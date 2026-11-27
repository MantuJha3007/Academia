import { Router } from 'express';
import {
  startLecture,
  endLecture,
  markAttendance,
  getAttendanceReport,
} from '../controllers/attendanceController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Lecture routes (batch TEACHER enrollment checked in controller)
router.post('/lectures/start', startLecture);
router.put('/lectures/:id/end', endLecture);

// Attendance routes
router.post('/attendance/mark', markAttendance);
router.get('/attendance/report/:studentId', getAttendanceReport);

export default router;
