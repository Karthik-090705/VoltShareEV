import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { Vehicle } from '../models/Vehicle';
import { Charger } from '../models/Charger';
import { Booking } from '../models/Booking';
import { Transaction } from '../models/Transaction';
import { Review } from '../models/Review';
import { Notification } from '../models/Notification';
import { AdminSettings } from '../models/AdminSettings';
import { connectDB } from '../config/db';

dotenv.config();

export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting VoltShare Database Seeding...');
    await connectDB();

    // Clear existing collections
    await User.deleteMany({});
    await Vehicle.deleteMany({});
    await Charger.deleteMany({});
    await Booking.deleteMany({});
    await Transaction.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});
    await AdminSettings.deleteMany({});

    // 1. Admin Settings
    const adminSettings = await AdminSettings.create({
      platformCommissionRate: 15,
      minimumPayoutAmount: 50,
      allowInstantBooking: false,
      autoApproveChargers: true,
    });

    // 2. Users (Admin, Hosts, Borrowers) - Every driver/host account supports both roles
    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@voltshare.com',
      password: 'Admin@123',
      role: 'SUPER_ADMIN',
      activeRole: 'SUPER_ADMIN',
      roles: ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0100',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    const hostSarah = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah@voltshare.com',
      password: 'Host@123',
      role: 'CHARGER_GIVER',
      activeRole: 'CHARGER_GIVER',
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0199',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    const hostMarcus = await User.create({
      name: 'Marcus Vance',
      email: 'marcus@voltshare.com',
      password: 'Host@123',
      role: 'CHARGER_GIVER',
      activeRole: 'CHARGER_GIVER',
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0188',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    const hostDavid = await User.create({
      name: 'David Miller',
      email: 'david@voltshare.com',
      password: 'Host@123',
      role: 'CHARGER_GIVER',
      activeRole: 'CHARGER_GIVER',
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0177',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    const borrowerElena = await User.create({
      name: 'Elena Rostova',
      email: 'elena@voltshare.com',
      password: 'User@123',
      role: 'BORROWER',
      activeRole: 'BORROWER',
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0144',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    const borrowerMichael = await User.create({
      name: 'Michael Chen',
      email: 'michael@voltshare.com',
      password: 'User@123',
      role: 'BORROWER',
      activeRole: 'BORROWER',
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: '+1 (512) 555-0155',
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
      isActive: true,
    });

    // 3. Vehicles
    const elenaVehicle = await Vehicle.create({
      userId: borrowerElena._id,
      make: 'Tesla',
      model: 'Model 3 Long Range',
      year: 2024,
      batteryCapacityKwh: 75,
      connectorType: 'TESLA_NACS',
      licensePlate: 'TX-ELN-33',
    });

    const michaelVehicle = await Vehicle.create({
      userId: borrowerMichael._id,
      make: 'Hyundai',
      model: 'Ioniq 5',
      year: 2023,
      batteryCapacityKwh: 77,
      connectorType: 'CCS2',
      licensePlate: 'TX-ION-55',
    });

    // 4. Charging Stations (Matching Stitch screens in Austin, TX)
    const charger1 = await Charger.create({
      name: 'Travis Heights Solar Station',
      description: 'Clean rooftop solar-powered Level 2 home charging station with Level 2 high output. Shaded, spacious driveway in quiet residential neighborhood.',
      hostId: hostSarah._id,
      photos: [
        'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: '1412 Newning Ave',
        city: 'Austin',
        state: 'TX',
        postalCode: '78704',
        country: 'USA',
        neighborhood: 'Travis Heights',
      },
      location: {
        type: 'Point',
        coordinates: [-97.7410, 30.2450], // Austin Travis Heights
      },
      isPrivate: true,
      connectorTypes: ['J1772', 'CCS2', 'TESLA_NACS'],
      powerKw: 11.5,
      pricePerKwh: 0.32,
      parkingType: 'Driveway',
      amenities: ['100% Solar Energy', 'Wi-Fi 6', 'Security Camera', 'Well Lit', 'Restroom Access'],
      operatingInstructions: 'Pull straight into the left driveway stall. Plug is located on the pillar.',
      availabilitySchedule: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        startTime: '07:00',
        endTime: '22:00',
      },
      isApproved: true,
      isActive: true,
      rating: 4.9,
      reviewCount: 38,
    });

    const charger2 = await Charger.create({
      name: 'Oakwood Residential L2',
      description: 'Fast 7.4 kW Level 2 charger right off the main avenue. Dedicated well-lit driveway parking stall with 24/7 smart lock cable.',
      hostId: hostMarcus._id,
      photos: [
        'https://images.unsplash.com/photo-1558441719-8b489c63f7d1?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: '1802 Oakwood Blvd',
        city: 'Austin',
        state: 'TX',
        postalCode: '78703',
        country: 'USA',
        neighborhood: 'Clarksville',
      },
      location: {
        type: 'Point',
        coordinates: [-97.7350, 30.2580],
      },
      isPrivate: true,
      connectorTypes: ['J1772', 'TYPE2'],
      powerKw: 7.4,
      pricePerKwh: 0.28,
      parkingType: 'Driveway',
      amenities: ['Wi-Fi', 'Security Camera', 'Pet Friendly'],
      operatingInstructions: 'Park facing the garage door. Cable is on the right wall.',
      availabilitySchedule: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        startTime: '08:00',
        endTime: '20:00',
      },
      isApproved: true,
      isActive: true,
      rating: 4.8,
      reviewCount: 22,
    });

    const charger3 = await Charger.create({
      name: 'Bouldin Creek Green Wallbox',
      description: 'High-speed 9.6 kW Pulsar Plus station in covered carport. 5-minute walk to South 1st Street cafes and eateries.',
      hostId: hostSarah._id,
      photos: [
        'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: '908 West Live Oak St',
        city: 'Austin',
        state: 'TX',
        postalCode: '78704',
        country: 'USA',
        neighborhood: 'Bouldin Creek',
      },
      location: {
        type: 'Point',
        coordinates: [-97.7600, 30.2500],
      },
      isPrivate: true,
      connectorTypes: ['J1772', 'TESLA_NACS'],
      powerKw: 9.6,
      pricePerKwh: 0.30,
      parkingType: 'Garage',
      amenities: ['Covered Parking', 'Wi-Fi', 'Coffee Nearby'],
      operatingInstructions: 'Plug in and tap confirm in app. Host will approve instantly.',
      availabilitySchedule: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        startTime: '06:00',
        endTime: '23:00',
      },
      isApproved: true,
      isActive: true,
      rating: 4.95,
      reviewCount: 45,
    });

    const charger4 = await Charger.create({
      name: 'South Congress DC Fast Hub',
      description: 'Ultra-fast 50 kW public commercial DC fast charging station behind the shopping galleria. No reservation needed or instant book.',
      hostId: hostDavid._id,
      photos: [
        'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: '1500 South Congress Ave',
        city: 'Austin',
        state: 'TX',
        postalCode: '78704',
        country: 'USA',
        neighborhood: 'South Congress',
      },
      location: {
        type: 'Point',
        coordinates: [-97.7510, 30.2400],
      },
      isPrivate: false, // Public station
      connectorTypes: ['CCS2', 'CHADEMO'],
      powerKw: 50.0,
      pricePerKwh: 0.45,
      parkingType: 'Dedicated Stall',
      amenities: ['24/7 Access', 'Shopping', 'Restrooms', 'Security Patrol'],
      operatingInstructions: 'Select connector on screen, plug in, charging begins automatically.',
      availabilitySchedule: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        startTime: '00:00',
        endTime: '23:59',
      },
      isApproved: true,
      isActive: true,
      rating: 4.7,
      reviewCount: 89,
    });

    const charger5 = await Charger.create({
      name: 'Barton Hills Driveway Station',
      description: '11 kW Level 2 charger nestled under tall oak trees. Perfect stop before hitting the Greenbelt trails.',
      hostId: hostMarcus._id,
      photos: [
        'https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?auto=format&fit=crop&w=800&q=80',
      ],
      address: {
        street: '2104 Barton Hills Dr',
        city: 'Austin',
        state: 'TX',
        postalCode: '78704',
        country: 'USA',
        neighborhood: 'Barton Hills',
      },
      location: {
        type: 'Point',
        coordinates: [-97.7800, 30.2550],
      },
      isPrivate: true,
      connectorTypes: ['J1772', 'CCS2'],
      powerKw: 11.0,
      pricePerKwh: 0.35,
      parkingType: 'Driveway',
      amenities: ['Scenic Area', 'Wi-Fi', 'Trail Access'],
      operatingInstructions: 'Driveway on right side of lawn.',
      availabilitySchedule: {
        days: ['Fri', 'Sat', 'Sun'],
        startTime: '07:00',
        endTime: '21:00',
      },
      isApproved: true,
      isActive: true,
      rating: 4.85,
      reviewCount: 16,
    });

    // 5. Bookings & Transactions
    // Completed Booking 1
    const booking1 = await Booking.create({
      bookingCode: 'VS-98214',
      borrowerId: borrowerElena._id,
      hostId: hostSarah._id,
      chargerId: charger1._id,
      vehicleId: elenaVehicle._id,
      vehicleDetails: {
        make: 'Tesla',
        model: 'Model 3',
        licensePlate: 'TX-ELN-33',
      },
      bookingDate: '2026-11-18',
      startTime: '14:00',
      endTime: '16:00',
      durationHours: 2,
      estimatedKwh: 19.5,
      pricePerKwh: 0.32,
      subtotal: 6.24,
      platformCommission: 0.94,
      hostEarnings: 5.30,
      grossAmount: 6.24,
      status: 'COMPLETED',
      paymentStatus: 'SUCCESS',
      paymentMethod: 'UPI / Card',
      transactionId: 'TXN-K8Z9-2041',
      exactLocationRevealed: true,
    });

    await Transaction.create({
      transactionId: 'TXN-K8Z9-2041',
      bookingId: booking1._id,
      payerId: borrowerElena._id,
      payeeId: hostSarah._id,
      chargerId: charger1._id,
      grossAmount: 6.24,
      platformCommission: 0.94,
      hostEarnings: 5.30,
      paymentMethod: 'Razorpay UPI',
      gateway: 'RAZORPAY',
      gatewayOrderId: 'order_seed_001',
      gatewayPaymentId: 'pay_seed_001',
      status: 'SUCCESS',
    });

    await Review.create({
      bookingId: booking1._id,
      chargerId: charger1._id,
      reviewerId: borrowerElena._id,
      rating: 5,
      comment: 'Super fast charging and Sarah was a wonderful host! The solar setup is so cool. Highly recommend.',
    });

    // Confirmed upcoming booking
    const booking2 = await Booking.create({
      bookingCode: 'VS-55102',
      borrowerId: borrowerMichael._id,
      hostId: hostMarcus._id,
      chargerId: charger2._id,
      vehicleId: michaelVehicle._id,
      vehicleDetails: {
        make: 'Hyundai',
        model: 'Ioniq 5',
        licensePlate: 'TX-ION-55',
      },
      bookingDate: '2026-11-21',
      startTime: '10:00',
      endTime: '12:00',
      durationHours: 2,
      estimatedKwh: 12.6,
      pricePerKwh: 0.28,
      subtotal: 3.53,
      platformCommission: 0.53,
      hostEarnings: 3.00,
      grossAmount: 3.53,
      status: 'CONFIRMED',
      paymentStatus: 'SUCCESS',
      paymentMethod: 'Credit Card',
      transactionId: 'TXN-J2M1-9982',
      exactLocationRevealed: true,
    });

    await Transaction.create({
      transactionId: 'TXN-J2M1-9982',
      bookingId: booking2._id,
      payerId: borrowerMichael._id,
      payeeId: hostMarcus._id,
      chargerId: charger2._id,
      grossAmount: 3.53,
      platformCommission: 0.53,
      hostEarnings: 3.00,
      paymentMethod: 'Credit Card',
      gateway: 'RAZORPAY',
      gatewayOrderId: 'order_seed_002',
      gatewayPaymentId: 'pay_seed_002',
      status: 'SUCCESS',
    });

    // Pending Booking (for Host Dashboard demonstration!)
    const bookingPending = await Booking.create({
      bookingCode: 'VS-32091',
      borrowerId: borrowerElena._id,
      hostId: hostMarcus._id,
      chargerId: charger2._id,
      vehicleId: elenaVehicle._id,
      vehicleDetails: {
        make: 'Tesla',
        model: 'Model 3',
        licensePlate: 'TX-ELN-33',
      },
      bookingDate: '2026-11-22',
      startTime: '15:00',
      endTime: '17:00',
      durationHours: 2,
      estimatedKwh: 12.6,
      pricePerKwh: 0.28,
      subtotal: 3.53,
      platformCommission: 0.53,
      hostEarnings: 3.00,
      grossAmount: 3.53,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      exactLocationRevealed: false, // Hidden until host accepts!
    });

    // Notifications
    await Notification.create({
      userId: hostMarcus._id,
      title: 'New Charging Request',
      message: 'Elena Rostova requested to charge her Tesla Model 3 at Oakwood Residential L2 on Nov 22, 15:00 - 17:00.',
      type: 'BOOKING_REQUEST',
      data: { bookingId: bookingPending._id },
    });

    console.log('✅ VoltShare Database Seeded Successfully!');
    console.log('----------------------------------------------------');
    console.log('🔑 TEST ACCOUNTS:');
    console.log('  👑 Super Admin: admin@voltshare.com / Admin@123');
    console.log('  ⚡ Host 1:      sarah@voltshare.com / Host@123');
    console.log('  ⚡ Host 2:      marcus@voltshare.com / Host@123');
    console.log('  🚗 Borrower 1:  elena@voltshare.com / User@123');
    console.log('  🚗 Borrower 2:  michael@voltshare.com / User@123');
    console.log('----------------------------------------------------');
  } catch (err) {
    console.error('❌ Seeding error:', err);
    throw err;
  }
};

if (require.main === module) {
  seedDatabase().then(() => {
    console.log('Done');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
