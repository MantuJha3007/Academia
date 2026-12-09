"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAttendanceReport = exports.markAttendance = exports.endLecture = exports.startLecture = void 0;
const LectureLog_1 = __importDefault(require("../models/LectureLog"));
const Attendance_1 = __importDefault(require("../models/Attendance"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const apiResponse_1 = require("../utils/apiResponse");
const dateUtils_1 = require("../utils/dateUtils");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/lectures/start ───────────────────────────────────────────────
const startLecture = async (req, res) => {
    try {
        const { batchId, topicTaught } = req.body;
        const teacherId = req.user.userId;
        if (!batchId || !topicTaught) {
            (0, apiResponse_1.sendError)(res, 'batchId and topicTaught are required', 400);
            return;
        }
        await (0, authHelpers_1.assertBatchRole)(teacherId, batchId, 'TEACHER');
        // Check if there's already an open lecture for this teacher+batch
        const openLecture = await LectureLog_1.default.findOne({
            teacherId,
            batchId,
            endTime: { $exists: false },
        });
        if (openLecture) {
            (0, apiResponse_1.sendError)(res, 'A lecture is already in progress. End it before starting a new one.', 409);
            return;
        }
        const lecture = await LectureLog_1.default.create({
            teacherId,
            batchId,
            topicTaught: String(topicTaught).trim(),
            startTime: new Date(),
        });
        (0, apiResponse_1.sendSuccess)(res, lecture, 'Lecture started', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.startLecture = startLecture;
// ─── PUT /api/lectures/:id/end ──────────────────────────────────────────────
const endLecture = async (req, res) => {
    try {
        const id = req.params.id;
        (0, authHelpers_1.assertValidObjectId)(id, 'lecture ID');
        const lecture = await LectureLog_1.default.findById(id);
        if (!lecture) {
            (0, apiResponse_1.sendError)(res, 'Lecture not found', 404);
            return;
        }
        if (lecture.teacherId.toString() !== req.user.userId) {
            (0, apiResponse_1.sendError)(res, 'Not authorized to end this lecture', 403);
            return;
        }
        if (lecture.endTime) {
            (0, apiResponse_1.sendError)(res, 'Lecture already ended', 409);
            return;
        }
        const endTime = new Date();
        const durationMinutes = Math.round((endTime.getTime() - lecture.startTime.getTime()) / 60000);
        const updated = await LectureLog_1.default.findByIdAndUpdate(id, { endTime, durationMinutes }, { new: true });
        (0, apiResponse_1.sendSuccess)(res, updated, 'Lecture ended');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.endLecture = endLecture;
// ─── POST /api/attendance/mark ──────────────────────────────────────────────
const markAttendance = async (req, res) => {
    try {
        const { batchId, lectureLogId, attendanceList } = req.body;
        // attendanceList: Array<{ studentId, status: 'PRESENT'|'ABSENT', paperGiven?: boolean }>
        if (!batchId || !Array.isArray(attendanceList)) {
            (0, apiResponse_1.sendError)(res, 'batchId and attendanceList[] are required', 400);
            return;
        }
        await (0, authHelpers_1.assertBatchRole)(req.user.userId, batchId, 'TEACHER');
        if (attendanceList.length === 0) {
            (0, apiResponse_1.sendError)(res, 'attendanceList cannot be empty', 400);
            return;
        }
        // Verify all studentIds are actively enrolled as STUDENT in this batch
        const enrolledStudents = await Enrollment_1.default.find({
            batchId,
            role: 'STUDENT',
            status: 'ACTIVE',
        }).select('userId');
        const enrolledSet = new Set(enrolledStudents.map((e) => e.userId.toString()));
        for (const item of attendanceList) {
            if (!enrolledSet.has(String(item.studentId))) {
                (0, apiResponse_1.sendError)(res, `Student ${item.studentId} is not actively enrolled in this batch`, 400);
                return;
            }
        }
        const date = new Date();
        const docs = attendanceList.map((item) => ({
            batchId,
            studentId: item.studentId,
            lectureLogId,
            date,
            status: item.status,
            paperGiven: item.paperGiven ?? false,
        }));
        const created = await Attendance_1.default.insertMany(docs);
        (0, apiResponse_1.sendSuccess)(res, created, `${created.length} attendance records saved`, 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.markAttendance = markAttendance;
// ─── GET /api/attendance/report/:studentId ──────────────────────────────────
const getAttendanceReport = async (req, res) => {
    try {
        const studentId = req.params.studentId;
        (0, authHelpers_1.assertValidObjectId)(studentId, 'student ID');
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const batchId = req.query.batchId;
        const orgId = req.query.orgId;
        const { start, end } = (0, dateUtils_1.getMonthBounds)(year, month);
        const requesterId = req.user.userId;
        const filter = {
            studentId,
            date: { $gte: start, $lte: end },
        };
        if (requesterId === studentId) {
            // Student viewing own attendance report
            if (batchId) {
                (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
                filter.batchId = batchId;
            }
            else if (orgId) {
                const orgBatchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
                filter.batchId = { $in: orgBatchIds };
            }
        }
        else {
            // Owner or Teacher viewing student's attendance — scope strictly to shared/owned batches
            let accessibleBatchIds = [];
            if (orgId) {
                await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
                accessibleBatchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
            }
            else {
                const [ownedOrgIds, teacherEnrollments] = await Promise.all([
                    (0, authHelpers_1.getOwnedOrgIds)(requesterId),
                    Enrollment_1.default.find({
                        userId: requesterId,
                        role: 'TEACHER',
                        status: 'ACTIVE',
                    }).select('batchId'),
                ]);
                const ownedBatchIds = await Batch_1.default.distinct('_id', {
                    organizationId: { $in: ownedOrgIds },
                });
                const teacherBatchIds = teacherEnrollments.map((e) => e.batchId);
                const uniqueIds = new Map();
                for (const id of [...ownedBatchIds, ...teacherBatchIds]) {
                    uniqueIds.set(id.toString(), id);
                }
                accessibleBatchIds = Array.from(uniqueIds.values());
            }
            if (batchId) {
                (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
                const allowed = accessibleBatchIds.some((id) => id.toString() === batchId);
                if (!allowed) {
                    (0, apiResponse_1.sendError)(res, 'Access denied to this batch', 403);
                    return;
                }
                accessibleBatchIds = accessibleBatchIds.filter((id) => id.toString() === batchId);
            }
            if (accessibleBatchIds.length === 0) {
                (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                return;
            }
            const studentEnrolledInAccessible = await Enrollment_1.default.exists({
                userId: studentId,
                batchId: { $in: accessibleBatchIds },
            });
            const studentHasRecords = await Attendance_1.default.exists({
                studentId,
                batchId: { $in: accessibleBatchIds },
            });
            if (!studentEnrolledInAccessible && !studentHasRecords) {
                (0, apiResponse_1.sendError)(res, 'Access denied. Student is not in your batches or organization.', 403);
                return;
            }
            filter.batchId = { $in: accessibleBatchIds };
        }
        const records = await Attendance_1.default.find(filter).populate('batchId', 'name subject');
        const present = records.filter((r) => r.status === 'PRESENT').length;
        const absent = records.filter((r) => r.status === 'ABSENT').length;
        const papersGiven = records.filter((r) => r.paperGiven).length;
        (0, apiResponse_1.sendSuccess)(res, {
            studentId,
            month,
            year,
            present,
            absent,
            total: records.length,
            papersGiven,
            records,
        });
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getAttendanceReport = getAttendanceReport;
//# sourceMappingURL=attendanceController.js.map