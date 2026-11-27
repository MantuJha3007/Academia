import { Router } from 'express';
import {
  generateFees,
  markFeePaid,
  getStudentFees,
  getProfitDashboard,
} from '../controllers/feeController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// POST /api/fees/generate - Org Owner (verified via batchId)
router.post('/generate', generateFees);

// PUT /api/fees/pay/:dueId - Org Owner (verified via fee -> batch -> org)
router.put('/pay/:dueId', markFeePaid);

// GET /api/fees/profit?orgId=... - Org Owner
router.get('/profit', getProfitDashboard);

// GET /api/fees/student/:studentId - Student (self) or Org Owner
router.get('/student/:studentId', getStudentFees);

export default router;
