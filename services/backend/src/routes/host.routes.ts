import { Router } from 'express';
import {
  getHostDashboard,
  getMyChargers,
  requestPayout,
  getPayoutHistory,
} from '../controllers/hostController';
import { verifyToken, requireRole } from '../middleware/auth';

const router = Router();

router.use(verifyToken);
router.use(requireRole('CHARGER_GIVER', 'SUPER_ADMIN'));

router.get('/dashboard', getHostDashboard);
router.get('/chargers', getMyChargers);
router.post('/payouts', requestPayout);
router.get('/payouts', getPayoutHistory);

export default router;
