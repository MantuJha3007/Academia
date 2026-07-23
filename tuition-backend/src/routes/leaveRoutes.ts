import { Router } from 'express';
import { applyLeave, approveLeave, getMyLeaves, getAllLeaves } from '../controllers/leaveController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// POST /api/leave/apply - Teacher only
router.post('/apply', requireRole('TEACHER'), applyLeave);

// GET /api/leave/my - Teacher sees own leaves
router.get('/my', requireRole('TEACHER'), getMyLeaves);

// GET /api/leave - Owner sees all leaves
router.get('/', requireRole('OWNER'), getAllLeaves);

// PUT /api/leave/:id/approve - Owner only
router.put('/:id/approve', requireRole('OWNER'), approveLeave);

export default router;
