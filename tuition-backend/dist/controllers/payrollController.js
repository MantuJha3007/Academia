"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllTeachersPayroll = exports.getTeacherPayroll = void 0;
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const payrollService_1 = require("../services/payrollService");
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
// ─── GET /api/payroll/:teacherId ────────────────────────────────────────────
const getTeacherPayroll = async (req, res) => {
    try {
        const teacherId = req.params.teacherId;
        (0, authHelpers_1.assertValidObjectId)(teacherId, 'teacher ID');
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const orgId = req.query.orgId;
        const requesterId = req.user.userId;
        let batchIds = [];
        if (orgId) {
            if (requesterId === teacherId) {
                // Teacher checking their own payroll in a specific org
                batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
                const enrolled = await Enrollment_1.default.exists({
                    userId: teacherId,
                    batchId: { $in: batchIds },
                    role: 'TEACHER',
                    status: 'ACTIVE',
                });
                if (!enrolled) {
                    // Maybe the requester is also the org owner
                    await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
                }
            }
            else {
                await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
                batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
            }
        }
        else if (requesterId === teacherId) {
            // Teacher checking their own payroll across all batches they teach
            const enrollments = await Enrollment_1.default.find({
                userId: teacherId,
                role: 'TEACHER',
                status: 'ACTIVE',
            }).select('batchId');
            batchIds = enrollments.map((e) => e.batchId);
        }
        else {
            // Owner checking a teacher across their owned organizations
            const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
            if (ownedOrgIds.length === 0) {
                (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                return;
            }
            batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
        }
        if (requesterId !== teacherId) {
            const enrolled = await Enrollment_1.default.exists({
                userId: teacherId,
                batchId: { $in: batchIds },
                role: 'TEACHER',
            });
            if (!enrolled) {
                (0, apiResponse_1.sendError)(res, 'Teacher is not enrolled in your organization', 404);
                return;
            }
        }
        const payroll = await (0, payrollService_1.calculatePayroll)(teacherId, year, month, batchIds);
        if (!payroll) {
            (0, apiResponse_1.sendError)(res, 'Teacher not found', 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, payroll);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getTeacherPayroll = getTeacherPayroll;
// ─── GET /api/payroll ───────────────────────────────────────────────────────
const getAllTeachersPayroll = async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const orgId = req.query.orgId;
        let batchIds = [];
        if (orgId) {
            await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
            batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
        }
        else {
            const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(req.user.userId);
            if (ownedOrgIds.length === 0) {
                (0, apiResponse_1.sendError)(res, 'Access denied. You do not own any organization.', 403);
                return;
            }
            batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
        }
        const teacherIds = await Enrollment_1.default.distinct('userId', {
            batchId: { $in: batchIds },
            role: 'TEACHER',
            status: 'ACTIVE',
        });
        const payrolls = await Promise.all(teacherIds.map((tId) => (0, payrollService_1.calculatePayroll)(tId.toString(), year, month, batchIds)));
        (0, apiResponse_1.sendSuccess)(res, payrolls.filter(Boolean));
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getAllTeachersPayroll = getAllTeachersPayroll;
//# sourceMappingURL=payrollController.js.map