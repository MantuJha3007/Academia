import { Router } from 'express';
import {
  createOrganization,
  getMyOrganizations,
  getOrganizationById,
  updateOrganization,
  deactivateOrganization,
  getOrganizationMembers,
  getOrganizationDashboard,
} from '../controllers/organizationController';
import { createBatch, getOrgBatches } from '../controllers/batchController';
import { getOrgEnrollmentRequests } from '../controllers/enrollmentController';
import { authenticate } from '../middleware/authMiddleware';
import { requireOrgOwner, requireOrgMemberOrOwner } from '../middleware/orgGuard';

const router = Router();

router.use(authenticate);

// ─── Organization CRUD ──────────────────────────────────────────────────────
router.post('/', createOrganization);
router.get('/mine', getMyOrganizations);
router.get('/:orgId', requireOrgMemberOrOwner('orgId'), getOrganizationById);
router.put('/:orgId', requireOrgOwner('orgId'), updateOrganization);
router.delete('/:orgId', requireOrgOwner('orgId'), deactivateOrganization);

// ─── Organization Management (Owner Only) ───────────────────────────────────
router.get('/:orgId/members', requireOrgOwner('orgId'), getOrganizationMembers);
router.get('/:orgId/dashboard', requireOrgOwner('orgId'), getOrganizationDashboard);
router.post('/:orgId/batches', requireOrgOwner('orgId'), createBatch);
router.get('/:orgId/batches', requireOrgOwner('orgId'), getOrgBatches);
router.get('/:orgId/requests', requireOrgOwner('orgId'), getOrgEnrollmentRequests);

export default router;
