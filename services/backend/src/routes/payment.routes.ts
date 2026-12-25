import { Router } from 'express';
import { createRazorpayOrder, verifyPayment } from '../controllers/paymentController';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.post('/create-order', verifyToken, createRazorpayOrder);
router.post('/verify', verifyToken, verifyPayment);

export default router;
