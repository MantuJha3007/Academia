import { Router } from 'express';
import {
  requestEnrollment,
  getMyEnrollmentRequests,
  getOrgEnrollmentRequests,
  approveEnrollmentRequest,
  rejectEnrollmentRequest,
  getMyBatches,
  directEnroll,
  removeEnrollment,
} from '../controllers/enrollmentController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// User actions
router.post('/request', requestEnrollment);
router.get('/my-requests', getMyEnrollmentRequests);
router.get('/my-batches', getMyBatches);

// Owner actions (org ownership checked in controller)
router.get('/requests', getOrgEnrollmentRequests);
router.put('/requests/:id/approve', approveEnrollmentRequest);
router.put('/requests/:id/reject', rejectEnrollmentRequest);
router.post('/direct', directEnroll);
router.delete('/:enrollmentId', removeEnrollment);

export default router;
