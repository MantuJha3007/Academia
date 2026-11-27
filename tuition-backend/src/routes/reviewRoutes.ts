import { Router } from 'express';
import { submitReview, getTeacherReviews } from '../controllers/reviewController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// POST /api/reviews/submit - Enrolled Student (verified in controller)
router.post('/submit', submitReview);

// GET /api/reviews/teacher/:teacherId - Org Owner or Teacher (self)
router.get('/teacher/:teacherId', getTeacherReviews);

export default router;
