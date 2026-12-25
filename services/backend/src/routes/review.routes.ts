import { Router } from 'express';
import { createReview, getChargerReviews } from '../controllers/reviewController';
import { verifyToken, optionalAuth } from '../middleware/auth';

const router = Router();

router.post('/', verifyToken, createReview);
router.get('/charger/:chargerId', optionalAuth, getChargerReviews);

export default router;
