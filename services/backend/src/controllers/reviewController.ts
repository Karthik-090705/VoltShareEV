import { Response } from 'express';
import { Review } from '../models/Review';
import { Charger } from '../models/Charger';
import { Booking } from '../models/Booking';
import { AuthRequest } from '../middleware/auth';

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating || !comment) {
      res.status(400).json({ success: false, message: 'Missing booking ID, rating, or comment.' });
      return;
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    if (booking.borrowerId.toString() !== req.user.id) {
      res.status(403).json({ success: false, message: 'Only the borrower can review this session.' });
      return;
    }

    const existing = await Review.findOne({ bookingId });
    if (existing) {
      res.status(400).json({ success: false, message: 'You have already reviewed this charging session.' });
      return;
    }

    const review = new Review({
      bookingId,
      chargerId: booking.chargerId,
      reviewerId: req.user.id,
      rating: Math.min(5, Math.max(1, rating)),
      comment,
    });

    await review.save();

    // Recalculate average rating for the charger
    const allReviews = await Review.find({ chargerId: booking.chargerId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Charger.findByIdAndUpdate(booking.chargerId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length,
    });

    res.status(201).json({ success: true, message: 'Review submitted successfully.', review });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error creating review.', error: error.message });
  }
};

export const getChargerReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { chargerId } = req.params;
    const reviews = await Review.find({ chargerId })
      .populate('reviewerId', 'name avatarUrl')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reviews.length, reviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching reviews.', error: error.message });
  }
};
