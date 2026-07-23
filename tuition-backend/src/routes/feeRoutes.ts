import { Router } from 'express';
import {
  generateFees,
  markFeePaid,
  getStudentFees,
  getProfitDashboard,
} from '../controllers/feeController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// POST /api/fees/generate - Owner only
router.post('/generate', requireRole('OWNER'), generateFees);

// PUT /api/fees/pay/:dueId - Owner only
router.put('/pay/:dueId', requireRole('OWNER'), markFeePaid);

// GET /api/fees/profit - Owner only
router.get('/profit', requireRole('OWNER'), getProfitDashboard);

// GET /api/fees/student/:studentId - Student + Owner
router.get('/student/:studentId', requireRole('OWNER', 'STUDENT'), getStudentFees);

export default router;
