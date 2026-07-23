import { Router } from 'express';
import {
  startLecture,
  endLecture,
  markAttendance,
  getAttendanceReport,
} from '../controllers/attendanceController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// Lecture routes
// POST /api/lectures/start - Teacher only
router.post('/lectures/start', requireRole('TEACHER'), startLecture);

// PUT /api/lectures/:id/end - Teacher only
router.put('/lectures/:id/end', requireRole('TEACHER'), endLecture);

// Attendance routes
// POST /api/attendance/mark - Teacher only
router.post('/attendance/mark', requireRole('TEACHER'), markAttendance);

// GET /api/attendance/report/:studentId - Student + Owner
router.get('/attendance/report/:studentId', requireRole('OWNER', 'STUDENT', 'TEACHER'), getAttendanceReport);

export default router;
