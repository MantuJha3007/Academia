"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const batchController_1 = require("../controllers/batchController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// POST /api/batches/create - Org Owner (verified via organizationId in body)
router.post('/create', batchController_1.createBatch);
// GET /api/batches - Batches owned by or enrolled in by current user
router.get('/', batchController_1.getAllBatches);
// GET /api/batches/:id - Enrolled member or Org Owner
router.get('/:id', batchController_1.getBatchById);
// PUT /api/batches/:id - Org Owner
router.put('/:id', batchController_1.updateBatch);
// PUT /api/batches/:id/timetable - Org Owner
router.put('/:id/timetable', batchController_1.updateTimetable);
// POST /api/batches/:id/regenerate-code - Org Owner
router.post('/:id/regenerate-code', batchController_1.regenerateInviteCode);
// PATCH /api/batches/:id/toggle-code - Org Owner
router.patch('/:id/toggle-code', batchController_1.toggleInviteCode);
exports.default = router;
//# sourceMappingURL=batchRoutes.js.map