import { Router } from 'express';
import {
  getNearbyChargers,
  getChargerById,
  createCharger,
  updateCharger,
  toggleChargerActive,
  deleteCharger,
} from '../controllers/chargerController';
import { verifyToken, optionalAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/nearby', optionalAuth, getNearbyChargers);
router.get('/:id', optionalAuth, getChargerById);
router.post('/', verifyToken, requireRole('CHARGER_GIVER', 'SUPER_ADMIN'), createCharger);
router.put('/:id', verifyToken, updateCharger);
router.patch('/:id/toggle-active', verifyToken, toggleChargerActive);
router.delete('/:id', verifyToken, deleteCharger);

export default router;
