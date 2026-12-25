import { Response } from 'express';
import { Booking } from '../models/Booking';
import { Charger } from '../models/Charger';
import { Transaction } from '../models/Transaction';
import { Payout } from '../models/Payout';
import { AuthRequest } from '../middleware/auth';

export const getHostDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const hostId = req.user.id;

    // Chargers stats
    const chargers = await Charger.find({ hostId });
    const totalChargers = chargers.length;
    const activeChargersCount = chargers.filter((c) => c.isActive && c.isApproved).length;

    // Average rating
    const ratingSum = chargers.reduce((acc, c) => acc + (c.rating || 5), 0);
    const averageRating = totalChargers > 0 ? Math.round((ratingSum / totalChargers) * 10) / 10 : 5.0;

    // Bookings
    const bookings = await Booking.find({ hostId });
    const totalBookings = bookings.length;
    const pendingRequestsCount = bookings.filter((b) => b.status === 'PENDING').length;
    const completedSessions = bookings.filter((b) => b.status === 'COMPLETED').length;

    // Earnings from confirmed/completed transactions
    const successfulTxns = await Transaction.find({ payeeId: hostId, status: 'SUCCESS' });

    const totalGross = successfulTxns.reduce((acc, t) => acc + t.grossAmount, 0);
    const totalCommission = successfulTxns.reduce((acc, t) => acc + t.platformCommission, 0);
    const netEarnings = successfulTxns.reduce((acc, t) => acc + t.hostEarnings, 0);

    // Filter by dates for daily, weekly, monthly
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const dailyEarnings = successfulTxns
      .filter((t) => new Date(t.createdAt) >= oneDayAgo)
      .reduce((acc, t) => acc + t.hostEarnings, 0);

    const weeklyEarnings = successfulTxns
      .filter((t) => new Date(t.createdAt) >= oneWeekAgo)
      .reduce((acc, t) => acc + t.hostEarnings, 0);

    const monthlyEarnings = successfulTxns
      .filter((t) => new Date(t.createdAt) >= oneMonthAgo)
      .reduce((acc, t) => acc + t.hostEarnings, 0);

    // Recent activity
    const recentActivity = bookings.slice(0, 5).map((b) => ({
      id: b._id.toString(),
      description: `Booking #${b.bookingCode} (${b.status})`,
      amount: b.hostEarnings,
      timestamp: b.createdAt.toISOString(),
      type: 'booking' as const,
    }));

    res.json({
      success: true,
      stats: {
        totalEarnings: Math.round(netEarnings * 100) / 100,
        grossTransactionValue: Math.round(totalGross * 100) / 100,
        monthlyEarnings: Math.round(monthlyEarnings * 100) / 100,
        weeklyEarnings: Math.round(weeklyEarnings * 100) / 100,
        dailyEarnings: Math.round(dailyEarnings * 100) / 100,
        platformCommissionPaid: Math.round(totalCommission * 100) / 100,
        netEarnings: Math.round(netEarnings * 100) / 100,
        totalBookings,
        pendingRequestsCount,
        completedSessions,
        totalChargers,
        activeChargersCount,
        averageRating,
        recentActivity,
      },
    });
  } catch (error: any) {
    console.error('getHostDashboard error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving dashboard stats.', error: error.message });
  }
};

export const getMyChargers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const chargers = await Charger.find({ hostId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, count: chargers.length, chargers });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error retrieving chargers.', error: error.message });
  }
};

export const requestPayout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { amount } = req.body;
    if (!amount || amount <= 0) {
      res.status(400).json({ success: false, message: 'Invalid payout amount.' });
      return;
    }

    const payout = new Payout({
      hostId: req.user.id,
      amount,
      status: 'PENDING',
      reference: `PO-${Date.now().toString(36).toUpperCase()}`,
    });

    await payout.save();

    res.status(201).json({
      success: true,
      message: 'Payout request submitted successfully.',
      payout,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error requesting payout.', error: error.message });
  }
};

export const getPayoutHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const payouts = await Payout.find({ hostId: req.user.id }).sort({ requestedAt: -1 });
    res.json({ success: true, payouts });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching payouts.', error: error.message });
  }
};
