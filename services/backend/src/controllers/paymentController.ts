import { Response } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Booking } from '../models/Booking';
import { Transaction } from '../models/Transaction';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middleware/auth';
import { notifyUser } from '../socket';

let razorpayInstance: Razorpay | null = null;
try {
  const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_voltshare_2026';
  const key_secret = process.env.RAZORPAY_KEY_SECRET || 'voltshare_rzp_mock_secret_key_prod';
  razorpayInstance = new Razorpay({ key_id, key_secret });
} catch (err) {
  console.log('Razorpay init in mock fallback mode');
}

export const createRazorpayOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate('chargerId');

    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    if (booking.paymentStatus === 'SUCCESS') {
      res.status(400).json({ success: false, message: 'This booking has already been paid for.' });
      return;
    }

    const amountInPaise = Math.round(booking.grossAmount * 100);

    let orderId = `order_volt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    if (razorpayInstance && process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('mock')) {
      try {
        const rzpOrder = await razorpayInstance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: booking.bookingCode,
          notes: {
            bookingId: booking._id.toString(),
            chargerId: booking.chargerId.toString(),
          },
        });
        orderId = rzpOrder.id;
      } catch (rzpErr) {
        console.warn('Razorpay live order failed, using simulated test order ID:', rzpErr);
      }
    }

    res.json({
      success: true,
      order: {
        id: orderId,
        amount: amountInPaise,
        currency: 'INR',
        grossAmount: booking.grossAmount,
        bookingCode: booking.bookingCode,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_voltshare_2026',
      },
    });
  } catch (error: any) {
    console.error('createRazorpayOrder error:', error);
    res.status(500).json({ success: false, message: 'Failed to initiate payment.', error: error.message });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      isSimulated,
      paymentMethod = 'UPI / NetBanking',
    } = req.body;

    const booking = await Booking.findById(bookingId).populate('chargerId').populate('hostId');
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    if (booking.paymentStatus === 'SUCCESS') {
      res.json({ success: true, message: 'Booking is already paid.', booking });
      return;
    }

    // Verify signature if not simulated test mode
    if (!isSimulated && razorpay_signature && process.env.RAZORPAY_KEY_SECRET) {
      const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (generatedSignature !== razorpay_signature) {
        res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
        return;
      }
    }

    // Step 1: Record gross transaction amount
    // Step 2: Platform commission already calculated on booking
    // Step 3: Owner net earnings already calculated
    // Step 4: Store transaction
    const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const transaction = new Transaction({
      transactionId,
      bookingId: booking._id,
      payerId: booking.borrowerId,
      payeeId: booking.hostId,
      chargerId: booking.chargerId,
      grossAmount: booking.grossAmount,
      platformCommission: booking.platformCommission,
      hostEarnings: booking.hostEarnings,
      paymentMethod,
      gateway: isSimulated ? 'MOCK_TEST' : 'RAZORPAY',
      gatewayOrderId: razorpay_order_id || `sim_${Date.now()}`,
      gatewayPaymentId: razorpay_payment_id || `pay_${Date.now()}`,
      status: 'SUCCESS',
    });

    await transaction.save();

    // Update booking
    booking.paymentStatus = 'SUCCESS';
    booking.status = 'CONFIRMED';
    booking.transactionId = transaction.transactionId;
    booking.paymentMethod = paymentMethod;
    await booking.save();

    // Step 5: Notify Host of payment receipt
    const host = booking.hostId as any;
    await Notification.create({
      userId: host._id,
      title: 'Payment Received! 💰',
      message: `Payment confirmed for booking ${booking.bookingCode}. Your net earnings: $${booking.hostEarnings}.`,
      type: 'PAYMENT_RECEIVED',
      data: { bookingId: booking._id, amount: booking.hostEarnings },
    });

    notifyUser(host._id.toString(), 'payment:received', {
      bookingId: booking._id,
      bookingCode: booking.bookingCode,
      amount: booking.hostEarnings,
    });

    res.json({
      success: true,
      message: 'Payment verified and booking confirmed successfully.',
      transaction,
      booking,
    });
  } catch (error: any) {
    console.error('verifyPayment error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed.', error: error.message });
  }
};
