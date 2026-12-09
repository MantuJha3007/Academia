"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const organizationController_1 = require("../controllers/organizationController");
const batchController_1 = require("../controllers/batchController");
const enrollmentController_1 = require("../controllers/enrollmentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const orgGuard_1 = require("../middleware/orgGuard");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// ─── Organization CRUD ──────────────────────────────────────────────────────
router.post('/', organizationController_1.createOrganization);
router.get('/mine', organizationController_1.getMyOrganizations);
router.get('/:orgId', (0, orgGuard_1.requireOrgMemberOrOwner)('orgId'), organizationController_1.getOrganizationById);
router.put('/:orgId', (0, orgGuard_1.requireOrgOwner)('orgId'), organizationController_1.updateOrganization);
router.delete('/:orgId', (0, orgGuard_1.requireOrgOwner)('orgId'), organizationController_1.deactivateOrganization);
// ─── Organization Management (Owner Only) ───────────────────────────────────
router.get('/:orgId/members', (0, orgGuard_1.requireOrgOwner)('orgId'), organizationController_1.getOrganizationMembers);
router.get('/:orgId/dashboard', (0, orgGuard_1.requireOrgOwner)('orgId'), organizationController_1.getOrganizationDashboard);
router.post('/:orgId/batches', (0, orgGuard_1.requireOrgOwner)('orgId'), batchController_1.createBatch);
router.get('/:orgId/batches', (0, orgGuard_1.requireOrgOwner)('orgId'), batchController_1.getOrgBatches);
router.get('/:orgId/requests', (0, orgGuard_1.requireOrgOwner)('orgId'), enrollmentController_1.getOrgEnrollmentRequests);
exports.default = router;
//# sourceMappingURL=organizationRoutes.js.map