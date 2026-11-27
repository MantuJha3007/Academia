import { Router } from 'express';
import { applyLeave, approveLeave, getMyLeaves, getAllLeaves } from '../controllers/leaveController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Teacher leave routes
router.post('/apply', applyLeave);
router.get('/my', getMyLeaves);

// Org Owner leave routes
router.get('/', getAllLeaves);
router.put('/:id/approve', approveLeave);

export default router;
