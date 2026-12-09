"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const enrollmentController_1 = require("../controllers/enrollmentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// User actions
router.post('/request', enrollmentController_1.requestEnrollment);
router.get('/my-requests', enrollmentController_1.getMyEnrollmentRequests);
router.get('/my-batches', enrollmentController_1.getMyBatches);
// Owner actions (org ownership checked in controller)
router.get('/requests', enrollmentController_1.getOrgEnrollmentRequests);
router.put('/requests/:id/approve', enrollmentController_1.approveEnrollmentRequest);
router.put('/requests/:id/reject', enrollmentController_1.rejectEnrollmentRequest);
router.post('/direct', enrollmentController_1.directEnroll);
router.delete('/:enrollmentId', enrollmentController_1.removeEnrollment);
exports.default = router;
//# sourceMappingURL=enrollmentRoutes.js.map