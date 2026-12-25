import { Response } from 'express';
import { Booking } from '../models/Booking';
import { Charger } from '../models/Charger';
import { AdminSettings } from '../models/AdminSettings';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middleware/auth';
import { notifyUser, broadcastEvent } from '../socket';

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      chargerId,
      vehicleId,
      vehicleDetails,
      bookingDate,
      startTime,
      durationHours,
    } = req.body;

    if (!chargerId || !bookingDate || !startTime || !durationHours) {
      res.status(400).json({ success: false, message: 'Missing required booking parameters.' });
      return;
    }

    const charger = await Charger.findById(chargerId).populate('hostId', 'name email phoneNumber');
    if (!charger) {
      res.status(404).json({ success: false, message: 'Charging station not found.' });
      return;
    }

    if (!charger.isActive || !charger.isApproved) {
      res.status(400).json({ success: false, message: 'This charger is currently not accepting bookings.' });
      return;
    }

    // Calculate end time
    const [startHour, startMin] = startTime.split(':').map(Number);
    const dur = parseFloat(durationHours);
    const endMinutes = startHour * 60 + startMin + dur * 60;
    const endH = Math.floor(endMinutes / 60) % 24;
    const endM = Math.floor(endMinutes % 60);
    const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

    // Overlapping booking prevention check
    const existingConflict = await Booking.findOne({
      chargerId: charger._id,
      bookingDate,
      status: { $in: ['ACCEPTED', 'CONFIRMED'] },
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } },
      ],
    });

    if (existingConflict) {
      res.status(409).json({
        success: false,
        message: 'This charging station is already booked for the selected time window.',
      });
      return;
    }

    // Calculations
    const estimatedKwh = Math.round(dur * charger.powerKw * 0.85 * 10) / 10;
    const subtotal = Math.round(estimatedKwh * charger.pricePerKwh * 100) / 100;

    // Platform commission rate from admin settings
    const settings = await AdminSettings.findOne();
    const rate = settings ? settings.platformCommissionRate : 15; // default 15%
    const platformCommission = Math.round(((subtotal * rate) / 100) * 100) / 100;
    const hostEarnings = Math.round((subtotal - platformCommission) * 100) / 100;
    const grossAmount = subtotal;

    const bookingCode = `VS-${Math.floor(10000 + Math.random() * 90000)}`;

    const hostId = (charger.hostId as any)?._id || charger.hostId;
    const chargerIdVal = (charger as any)?._id || charger.id;

    const booking = await Booking.create({
      bookingCode,
      borrowerId: req.user.id,
      hostId: hostId,
      chargerId: chargerIdVal,
      vehicleId,
      vehicleDetails: vehicleDetails || {
        make: 'Tesla',
        model: 'Model 3',
        licensePlate: 'EV-VOLT',
      },
      bookingDate,
      startTime,
      endTime,
      durationHours: dur,
      estimatedKwh,
      pricePerKwh: charger.pricePerKwh,
      subtotal,
      platformCommission,
      hostEarnings,
      grossAmount,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      exactLocationRevealed: !charger.isPrivate, // Public chargers already reveal address
    });

    // Create notification for Host
    await Notification.create({
      userId: hostId,
      title: 'New Charging Request',
      message: `${req.user.name} requested a charging slot at ${charger.name} for ${bookingDate} from ${startTime} to ${endTime}.`,
      type: 'BOOKING_REQUEST',
      data: { bookingId: booking._id },
    });

    // Notify Host in real-time via Socket.IO
    notifyUser(hostId.toString(), 'booking:new_request', {
      bookingId: booking._id,
      bookingCode: booking.bookingCode,
      chargerName: charger.name,
      borrowerName: req.user.name,
      bookingDate,
      startTime,
      durationHours: dur,
      hostEarnings,
    });

    res.status(201).json({
      success: true,
      message: 'Booking request sent to host.',
      booking,
    });
  } catch (error: any) {
    console.error('createBooking error:', error);
    res.status(500).json({ success: false, message: 'Failed to create booking.', error: error.message });
  }
};

export const getBorrowerBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const bookings = await Booking.find({ borrowerId: req.user.id })
      .populate('chargerId')
      .populate('hostId', 'name avatarUrl phoneNumber')
      .sort({ createdAt: -1 });

    // Format output and handle location privacy
    const list = bookings.map((b: any) => {
      const bObj = b.toObject();
      const charger = bObj.chargerId;
      const isRevealed = bObj.exactLocationRevealed || (charger && !charger.isPrivate);

      if (charger && !isRevealed) {
        charger.address.street = 'Exact address will appear upon host approval';
      }

      return {
        ...bObj,
        chargerAddress: charger ? charger.address : null,
      };
    });

    res.json({ success: true, count: list.length, bookings: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching bookings.', error: error.message });
  }
};

export const getHostRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { status } = req.query;
    const filter: any = { hostId: req.user.id };

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    const requests = await Booking.find(filter)
      .populate('borrowerId', 'name email phoneNumber avatarUrl')
      .populate('chargerId')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, requests });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching host requests.', error: error.message });
  }
};

export const acceptBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate('chargerId');

    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    const hostId = (booking.hostId as any)?._id || booking.hostId;
    if (hostId.toString() !== req.user?.id && req.user?.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Not authorized to accept this booking.' });
      return;
    }

    if (booking.status !== 'PENDING') {
      res.status(400).json({ success: false, message: `Cannot accept booking in ${booking.status} status.` });
      return;
    }

    // Update status to ACCEPTED and unlock exact location
    booking.status = 'ACCEPTED';
    booking.exactLocationRevealed = true;
    await booking.save();

    // Auto-reject any other pending requests for the same charger that overlap
    await Booking.updateMany(
      {
        _id: { $ne: booking._id },
        chargerId: booking.chargerId,
        bookingDate: booking.bookingDate,
        status: 'PENDING',
        startTime: { $lt: booking.endTime },
        endTime: { $gt: booking.startTime },
      },
      {
        $set: {
          status: 'REJECTED',
          rejectionReason: 'Host accepted another booking for this overlapping time slot.',
        },
      }
    );

    // Notify Borrower
    const charger = booking.chargerId as any;
    const fullAddress = charger ? `${charger.address.street}, ${charger.address.city}, ${charger.address.state}` : '';

    await Notification.create({
      userId: booking.borrowerId,
      title: 'Charging Request Accepted! 🎉',
      message: `Your booking for ${charger?.name || 'station'} was accepted. Exact location: ${fullAddress}. Proceed with payment to confirm.`,
      type: 'BOOKING_ACCEPTED',
      data: { bookingId: booking._id, fullAddress },
    });

    // Real-time update to borrower
    notifyUser(booking.borrowerId.toString(), 'booking:accepted', {
      bookingId: booking._id,
      status: 'ACCEPTED',
      exactLocationRevealed: true,
      fullAddress,
    });

    res.json({
      success: true,
      message: 'Booking accepted. Exact location has been made available to the borrower.',
      booking,
    });
  } catch (error: any) {
    console.error('acceptBooking error:', error);
    res.status(500).json({ success: false, message: 'Error accepting booking.', error: error.message });
  }
};

export const rejectBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const booking = await Booking.findById(id).populate('chargerId');

    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    if (booking.hostId.toString() !== req.user?.id && req.user?.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Not authorized.' });
      return;
    }

    booking.status = 'REJECTED';
    booking.rejectionReason = reason || 'Host is unavailable during this time slot.';
    await booking.save();

    // Notify Borrower
    await Notification.create({
      userId: booking.borrowerId,
      title: 'Charging Request Declined',
      message: `Your request was declined: ${booking.rejectionReason}`,
      type: 'BOOKING_REJECTED',
      data: { bookingId: booking._id },
    });

    notifyUser(booking.borrowerId.toString(), 'booking:rejected', {
      bookingId: booking._id,
      status: 'REJECTED',
      reason: booking.rejectionReason,
    });

    res.json({ success: true, message: 'Booking request rejected.', booking });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error rejecting booking.', error: error.message });
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const booking = await Booking.findById(id);

    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    const isBorrower = booking.borrowerId.toString() === req.user?.id;
    const isHost = booking.hostId.toString() === req.user?.id;
    const isAdmin = req.user?.role === 'SUPER_ADMIN';

    if (!isBorrower && !isHost && !isAdmin) {
      res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
      return;
    }

    booking.status = 'CANCELLED';
    booking.cancellationReason = reason || 'Cancelled by user.';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled.', booking });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error cancelling booking.', error: error.message });
  }
};

export const completeBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);

    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    booking.status = 'COMPLETED';
    await booking.save();

    res.json({ success: true, message: 'Charging session marked as completed.', booking });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error completing booking.', error: error.message });
  }
};
