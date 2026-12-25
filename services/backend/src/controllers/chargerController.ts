import { Request, Response } from 'express';
import { Charger } from '../models/Charger';
import { Booking } from '../models/Booking';
import { AdminSettings } from '../models/AdminSettings';
import { AuthRequest } from '../middleware/auth';

// Helper to mask address for privacy
const sanitizeChargerForBorrower = (chargerDoc: any, hasApprovedBooking: boolean = false) => {
  const charger = chargerDoc.toObject ? chargerDoc.toObject() : { ...chargerDoc };

  // If private and user does not have an approved/accepted booking, mask exact street
  if (charger.isPrivate && !hasApprovedBooking) {
    charger.address = {
      street: 'Exact address revealed after owner approval',
      city: charger.address.city,
      state: charger.address.state,
      postalCode: charger.address.postalCode,
      country: charger.address.country,
      neighborhood: charger.address.neighborhood || `${charger.address.city} Area`,
    };
  }

  return charger;
};

export const getNearbyChargers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      latitude,
      longitude,
      radiusMiles = 30,
      connectorType,
      minPowerKw,
      maxPricePerKwh,
      isPrivate,
      search,
    } = req.query;

    const lat = latitude ? parseFloat(latitude as string) : 30.2672; // default Austin center
    const lng = longitude ? parseFloat(longitude as string) : -97.7431;

    // Convert miles to radians for MongoDB $centerSphere (Earth radius ~ 3963.2 miles)
    const radiusInRadians = parseFloat(radiusMiles as string) / 3963.2;

    const filter: any = {
      isActive: true,
      isApproved: true,
      location: {
        $geoWithin: {
          $centerSphere: [[lng, lat], radiusInRadians],
        },
      },
    };

    if (connectorType && connectorType !== 'ALL') {
      filter.connectorTypes = connectorType;
    }

    if (minPowerKw) {
      filter.powerKw = { $gte: parseFloat(minPowerKw as string) };
    }

    if (maxPricePerKwh) {
      filter.pricePerKwh = { $lte: parseFloat(maxPricePerKwh as string) };
    }

    if (isPrivate !== undefined && isPrivate !== '') {
      filter.isPrivate = isPrivate === 'true';
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { description: { $regex: search as string, $options: 'i' } },
        { 'address.city': { $regex: search as string, $options: 'i' } },
        { 'address.neighborhood': { $regex: search as string, $options: 'i' } },
      ];
    }

    const chargers = await Charger.find(filter).populate('hostId', 'name avatarUrl rating');

    // Calculate approximate distance for each and mask privacy
    const processed = chargers.map((c: any) => {
      const cLng = c.location.coordinates[0];
      const cLat = c.location.coordinates[1];
      // Haversine distance in miles
      const dLat = ((cLat - lat) * Math.PI) / 180;
      const dLon = ((cLng - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((cLat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const cDist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distanceMiles = Math.round(3963.2 * cDist * 10) / 10;

      const sanitized = sanitizeChargerForBorrower(c, false);
      return {
        ...sanitized,
        distanceMiles,
      };
    });

    // Sort by distance ascending
    processed.sort((a, b) => (a.distanceMiles || 0) - (b.distanceMiles || 0));

    res.json({ success: true, count: processed.length, chargers: processed });
  } catch (error: any) {
    console.error('getNearbyChargers error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving nearby chargers.', error: error.message });
  }
};

export const getChargerById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const charger = await Charger.findById(id).populate('hostId', 'name avatarUrl phoneNumber');

    if (!charger) {
      res.status(404).json({ success: false, message: 'Charger not found.' });
      return;
    }

    let hasApprovedBooking = false;

    if (req.user) {
      // If user is the host or admin, reveal exact location
      if (
        charger.hostId._id.toString() === req.user.id ||
        req.user.role === 'SUPER_ADMIN'
      ) {
        hasApprovedBooking = true;
      } else {
        // Check if borrower has an accepted, confirmed, or completed booking
        const existingBooking = await Booking.findOne({
          chargerId: charger._id,
          borrowerId: req.user.id,
          status: { $in: ['ACCEPTED', 'CONFIRMED', 'COMPLETED'] },
        });
        if (existingBooking) {
          hasApprovedBooking = true;
        }
      }
    }

    const sanitized = sanitizeChargerForBorrower(charger, hasApprovedBooking);

    res.json({
      success: true,
      charger: sanitized,
      exactLocationRevealed: hasApprovedBooking || !charger.isPrivate,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching charger details.', error: error.message });
  }
};

export const createCharger = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      name,
      description,
      photos,
      street,
      city,
      state,
      postalCode,
      country,
      neighborhood,
      latitude,
      longitude,
      isPrivate,
      connectorTypes,
      powerKw,
      pricePerKwh,
      parkingType,
      amenities,
      operatingInstructions,
      availabilityDays,
      startTime,
      endTime,
    } = req.body;

    if (!name || !city || !state || !postalCode || !powerKw || !pricePerKwh) {
      res.status(400).json({ success: false, message: 'Required charger specifications missing.' });
      return;
    }

    // Default coordinates if not provided (Austin center with slight jitter)
    const lat = latitude ? parseFloat(latitude) : 30.2672 + (Math.random() - 0.5) * 0.05;
    const lng = longitude ? parseFloat(longitude) : -97.7431 + (Math.random() - 0.5) * 0.05;

    // Check admin settings for auto approval
    const settings = await AdminSettings.findOne();
    const autoApprove = settings ? settings.autoApproveChargers : true;

    const charger = new Charger({
      name,
      description: description || '',
      hostId: req.user.id,
      photos: photos && photos.length ? photos : [
        'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: street || '1204 South Congress Ave',
        city,
        state,
        postalCode,
        country: country || 'USA',
        neighborhood: neighborhood || city,
      },
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      isPrivate: isPrivate !== undefined ? isPrivate : true,
      connectorTypes: connectorTypes || ['J1772', 'CCS2'],
      powerKw: parseFloat(powerKw),
      pricePerKwh: parseFloat(pricePerKwh),
      parkingType: parkingType || 'Driveway',
      amenities: amenities || ['Wi-Fi', 'Security Camera', 'Well Lit'],
      operatingInstructions: operatingInstructions || 'Plug in and message host upon arrival.',
      availabilitySchedule: {
        days: availabilityDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        startTime: startTime || '08:00',
        endTime: endTime || '22:00',
      },
      isApproved: autoApprove,
      isActive: true,
      rating: 5.0,
      reviewCount: 0,
    });

    await charger.save();

    res.status(201).json({
      success: true,
      message: 'Charger registered successfully.',
      charger,
    });
  } catch (error: any) {
    console.error('createCharger error:', error);
    res.status(500).json({ success: false, message: 'Failed to create charger.', error: error.message });
  }
};

export const updateCharger = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const charger = await Charger.findById(id);

    if (!charger) {
      res.status(404).json({ success: false, message: 'Charger not found.' });
      return;
    }

    if (charger.hostId.toString() !== req.user?.id && req.user?.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Not authorized to modify this charger.' });
      return;
    }

    Object.assign(charger, req.body);
    await charger.save();

    res.json({ success: true, message: 'Charger updated successfully.', charger });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error updating charger.', error: error.message });
  }
};

export const toggleChargerActive = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const charger = await Charger.findById(id);

    if (!charger) {
      res.status(404).json({ success: false, message: 'Charger not found.' });
      return;
    }

    if (charger.hostId.toString() !== req.user?.id && req.user?.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Not authorized.' });
      return;
    }

    charger.isActive = !charger.isActive;
    await charger.save();

    res.json({
      success: true,
      message: `Charger is now ${charger.isActive ? 'Active' : 'Inactive'}.`,
      isActive: charger.isActive,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error toggling status.', error: error.message });
  }
};

export const deleteCharger = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const charger = await Charger.findById(id);

    if (!charger) {
      res.status(404).json({ success: false, message: 'Charger not found.' });
      return;
    }

    if (charger.hostId.toString() !== req.user?.id && req.user?.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Not authorized.' });
      return;
    }

    await Charger.findByIdAndDelete(id);
    res.json({ success: true, message: 'Charger deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error deleting charger.', error: error.message });
  }
};
