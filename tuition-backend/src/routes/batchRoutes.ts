import { Router } from 'express';
import {
  createBatch,
  getBatchById,
  getAllBatches,
  updateTimetable,
  updateBatch,
} from '../controllers/batchController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// POST /api/batches/create - Owner only
router.post('/create', requireRole('OWNER'), createBatch);

// GET /api/batches - All authenticated
router.get('/', getAllBatches);

// GET /api/batches/:id - All authenticated
router.get('/:id', getBatchById);

// PUT /api/batches/:id - Owner only
router.put('/:id', requireRole('OWNER'), updateBatch);

// PUT /api/batches/:id/timetable - Owner only
router.put('/:id/timetable', requireRole('OWNER'), updateTimetable);

export default router;
