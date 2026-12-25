import { Router } from 'express';
import {
  getAdminOverview,
  getAdminAnalytics,
  getAllUsers,
  toggleUserStatus,
  getAllChargers,
  updateChargerApproval,
  getAllBookings,
  getAllTransactions,
  getCommissionSettings,
  updateCommissionSettings,
  exportReportCsv,
} from '../controllers/adminController';
import { verifyToken, requireRole } from '../middleware/auth';

const router = Router();

router.use(verifyToken);
router.use(requireRole('SUPER_ADMIN'));

router.get('/overview', getAdminOverview);
router.get('/analytics', getAdminAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/chargers', getAllChargers);
router.patch('/chargers/:id/approval', updateChargerApproval);
router.get('/bookings', getAllBookings);
router.get('/transactions', getAllTransactions);
router.get('/commission', getCommissionSettings);
router.post('/commission', updateCommissionSettings);
router.get('/reports/export', exportReportCsv);

export default router;
