import { Router } from 'express';
import { register, login, getMe, switchRole, forgotPassword, addVehicle } from '../controllers/authController';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.post('/switch-role', verifyToken, switchRole);
router.post('/forgot-password', forgotPassword);
router.post('/vehicles', verifyToken, addVehicle);

export default router;
