"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const feeController_1 = require("../controllers/feeController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// POST /api/fees/generate - Org Owner (verified via batchId)
router.post('/generate', feeController_1.generateFees);
// PUT /api/fees/pay/:dueId - Org Owner (verified via fee -> batch -> org)
router.put('/pay/:dueId', feeController_1.markFeePaid);
// GET /api/fees/profit?orgId=... - Org Owner
router.get('/profit', feeController_1.getProfitDashboard);
// GET /api/fees/student/:studentId - Student (self) or Org Owner
router.get('/student/:studentId', feeController_1.getStudentFees);
exports.default = router;
//# sourceMappingURL=feeRoutes.js.map