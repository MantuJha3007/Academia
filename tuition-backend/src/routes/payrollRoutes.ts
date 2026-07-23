import { Router } from 'express';
import { getTeacherPayroll, getAllTeachersPayroll } from '../controllers/payrollController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// GET /api/payroll - All teachers (Owner)
router.get('/', requireRole('OWNER'), getAllTeachersPayroll);

// GET /api/payroll/:teacherId - Single teacher payroll (Owner)
router.get('/:teacherId', requireRole('OWNER'), getTeacherPayroll);

export default router;
