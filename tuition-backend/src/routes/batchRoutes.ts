import { Router } from 'express';
import {
  createBatch,
  getBatchById,
  getAllBatches,
  updateTimetable,
  updateBatch,
  regenerateInviteCode,
  toggleInviteCode,
} from '../controllers/batchController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// POST /api/batches/create - Org Owner (verified via organizationId in body)
router.post('/create', createBatch);

// GET /api/batches - Batches owned by or enrolled in by current user
router.get('/', getAllBatches);

// GET /api/batches/:id - Enrolled member or Org Owner
router.get('/:id', getBatchById);

// PUT /api/batches/:id - Org Owner
router.put('/:id', updateBatch);

// PUT /api/batches/:id/timetable - Org Owner
router.put('/:id/timetable', updateTimetable);

// POST /api/batches/:id/regenerate-code - Org Owner
router.post('/:id/regenerate-code', regenerateInviteCode);

// PATCH /api/batches/:id/toggle-code - Org Owner
router.patch('/:id/toggle-code', toggleInviteCode);

export default router;
