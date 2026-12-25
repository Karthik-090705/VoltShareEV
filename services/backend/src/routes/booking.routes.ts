import { Router } from 'express';
import {
  createBooking,
  getBorrowerBookings,
  getHostRequests,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  completeBooking,
} from '../controllers/bookingController';
import { verifyToken, requireRole } from '../middleware/auth';

const router = Router();

router.post('/', verifyToken, createBooking);
router.get('/my-bookings', verifyToken, getBorrowerBookings);
router.get('/host-requests', verifyToken, requireRole('CHARGER_GIVER', 'SUPER_ADMIN'), getHostRequests);
router.patch('/:id/accept', verifyToken, requireRole('CHARGER_GIVER', 'SUPER_ADMIN'), acceptBooking);
router.patch('/:id/reject', verifyToken, requireRole('CHARGER_GIVER', 'SUPER_ADMIN'), rejectBooking);
router.patch('/:id/cancel', verifyToken, cancelBooking);
router.patch('/:id/complete', verifyToken, completeBooking);

export default router;
