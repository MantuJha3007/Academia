import { Router } from 'express';
import { getTeacherPayroll, getAllTeachersPayroll } from '../controllers/payrollController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// GET /api/payroll?orgId=... - Org Owner
router.get('/', getAllTeachersPayroll);

// GET /api/payroll/:teacherId?orgId=... - Org Owner or Teacher (self)
router.get('/:teacherId', getTeacherPayroll);

export default router;
