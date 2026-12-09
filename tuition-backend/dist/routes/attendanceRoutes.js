"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const attendanceController_1 = require("../controllers/attendanceController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// Lecture routes (batch TEACHER enrollment checked in controller)
router.post('/lectures/start', attendanceController_1.startLecture);
router.put('/lectures/:id/end', attendanceController_1.endLecture);
// Attendance routes
router.post('/attendance/mark', attendanceController_1.markAttendance);
router.get('/attendance/report/:studentId', attendanceController_1.getAttendanceReport);
exports.default = router;
//# sourceMappingURL=attendanceRoutes.js.map