import { Router } from 'express';
import { getMyNotifications, markAsRead } from '../controllers/notificationController';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.use(verifyToken);
router.get('/', getMyNotifications);
router.patch('/:id/read', markAsRead);

export default router;
