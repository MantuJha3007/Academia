"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllLeaves = exports.getMyLeaves = exports.approveLeave = exports.applyLeave = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Leave_1 = __importDefault(require("../models/Leave"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/leave/apply ──────────────────────────────────────────────────
const applyLeave = async (req, res) => {
    try {
        const { date, reason } = req.body;
        const teacherId = req.user.userId;
        if (!date || !reason) {
            (0, apiResponse_1.sendError)(res, 'date and reason are required', 400);
            return;
        }
        const isTeacherAnywhere = await Enrollment_1.default.exists({
            userId: teacherId,
            role: 'TEACHER',
            status: 'ACTIVE',
        });
        if (!isTeacherAnywhere) {
            (0, apiResponse_1.sendError)(res, 'Only active teachers can apply for leave', 403);
            return;
        }
        const leave = await Leave_1.default.create({
            teacherId,
            date: new Date(date),
            reason: String(reason).trim(),
        });
        (0, apiResponse_1.sendSuccess)(res, leave, 'Leave application submitted', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.applyLeave = applyLeave;
// ─── PUT /api/leave/:id/approve ─────────────────────────────────────────────
const approveLeave = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body; // 'APPROVED' | 'REJECTED'
        const approverId = req.user.userId;
        (0, authHelpers_1.assertValidObjectId)(id, 'leave ID');
        if (!['APPROVED', 'REJECTED'].includes(status)) {
            (0, apiResponse_1.sendError)(res, "status must be 'APPROVED' or 'REJECTED'", 400);
            return;
        }
        const existingLeave = await Leave_1.default.findById(id);
        if (!existingLeave) {
            (0, apiResponse_1.sendError)(res, 'Leave request not found', 404);
            return;
        }
        // Verify approver owns an organization where this teacher is actively enrolled
        const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(approverId);
        const ownedBatchIds = await Batch_1.default.distinct('_id', {
            organizationId: { $in: ownedOrgIds },
        });
        const isTeacherInOwnedOrg = await Enrollment_1.default.exists({
            userId: existingLeave.teacherId,
            batchId: { $in: ownedBatchIds },
            role: 'TEACHER',
            status: 'ACTIVE',
        });
        if (!isTeacherInOwnedOrg) {
            (0, apiResponse_1.sendError)(res, 'Access denied. Teacher is not enrolled in your organization.', 403);
            return;
        }
        existingLeave.status = status;
        existingLeave.approvedBy = new mongoose_1.default.Types.ObjectId(approverId);
        await existingLeave.save();
        const populated = await Leave_1.default.findById(existingLeave._id).populate('teacherId', 'name email avatar');
        (0, apiResponse_1.sendSuccess)(res, populated, `Leave ${status.toLowerCase()}`);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.approveLeave = approveLeave;
// ─── GET /api/leave/my ──────────────────────────────────────────────────────
const getMyLeaves = async (req, res) => {
    try {
        const teacherId = req.user.userId;
        const leaves = await Leave_1.default.find({ teacherId }).sort({ date: -1 });
        (0, apiResponse_1.sendSuccess)(res, leaves);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getMyLeaves = getMyLeaves;
// ─── GET /api/leave ─────────────────────────────────────────────────────────
const getAllLeaves = async (req, res) => {
    try {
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
        const leaves = await Leave_1.default.find({ teacherId: { $in: teacherIds } })
            .populate('teacherId', 'name email avatar')
            .sort({ createdAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, leaves);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getAllLeaves = getAllLeaves;
//# sourceMappingURL=leaveController.js.map