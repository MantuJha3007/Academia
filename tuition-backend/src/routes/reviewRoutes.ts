import { Router } from 'express';
import { submitReview, getTeacherReviews } from '../controllers/reviewController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

router.use(authenticate);

// POST /api/reviews/submit - Student only
router.post('/submit', requireRole('STUDENT'), submitReview);

// GET /api/reviews/teacher/:teacherId - Owner
router.get('/teacher/:teacherId', requireRole('OWNER'), getTeacherReviews);

export default router;
