"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const leaveController_1 = require("../controllers/leaveController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// Teacher leave routes
router.post('/apply', leaveController_1.applyLeave);
router.get('/my', leaveController_1.getMyLeaves);
// Org Owner leave routes
router.get('/', leaveController_1.getAllLeaves);
router.put('/:id/approve', leaveController_1.approveLeave);
exports.default = router;
//# sourceMappingURL=leaveRoutes.js.map