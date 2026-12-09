"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payrollController_1 = require("../controllers/payrollController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// GET /api/payroll?orgId=... - Org Owner
router.get('/', payrollController_1.getAllTeachersPayroll);
// GET /api/payroll/:teacherId?orgId=... - Org Owner or Teacher (self)
router.get('/:teacherId', payrollController_1.getTeacherPayroll);
exports.default = router;
//# sourceMappingURL=payrollRoutes.js.map