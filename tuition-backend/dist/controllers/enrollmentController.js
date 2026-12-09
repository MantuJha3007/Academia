"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeEnrollment = exports.directEnroll = exports.getMyBatches = exports.rejectEnrollmentRequest = exports.approveEnrollmentRequest = exports.getOrgEnrollmentRequests = exports.getMyEnrollmentRequests = exports.requestEnrollment = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Batch_1 = __importDefault(require("../models/Batch"));
const User_1 = __importDefault(require("../models/User"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const EnrollmentRequest_1 = __importDefault(require("../models/EnrollmentRequest"));
const Organization_1 = __importDefault(require("../models/Organization"));
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/enroll/request ───────────────────────────────────────────────
const requestEnrollment = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { inviteCode, role, message } = req.body;
        if (!inviteCode || !role) {
            (0, apiResponse_1.sendError)(res, 'inviteCode and role (TEACHER or STUDENT) are required', 400);
            return;
        }
        if (role !== 'TEACHER' && role !== 'STUDENT') {
            (0, apiResponse_1.sendError)(res, 'role must be TEACHER or STUDENT', 400);
            return;
        }
        const normalizedCode = String(inviteCode).trim().toUpperCase();
        const batch = await Batch_1.default.findOne({ inviteCode: normalizedCode });
        if (!batch) {
            (0, apiResponse_1.sendError)(res, 'Invalid invite code', 404);
            return;
        }
        const org = await Organization_1.default.findOne({ _id: batch.organizationId, isActive: true });
        if (!org) {
            (0, apiResponse_1.sendError)(res, 'This batch belongs to an inactive organization', 400);
            return;
        }
        if (!batch.inviteCodeActive) {
            (0, apiResponse_1.sendError)(res, 'This invite code is no longer active', 400);
            return;
        }
        // Check if already actively enrolled
        const existingEnrollment = await Enrollment_1.default.findOne({
            userId,
            batchId: batch._id,
            status: 'ACTIVE',
        });
        if (existingEnrollment) {
            (0, apiResponse_1.sendError)(res, 'You are already enrolled in this batch', 409);
            return;
        }
        // Check for duplicate pending request
        const existingPending = await EnrollmentRequest_1.default.findOne({
            userId,
            batchId: batch._id,
            status: 'PENDING',
        });
        if (existingPending) {
            (0, apiResponse_1.sendError)(res, 'You already have a pending request for this batch', 409);
            return;
        }
        const request = await EnrollmentRequest_1.default.create({
            userId,
            batchId: batch._id,
            role,
            status: 'PENDING',
            inviteCode: normalizedCode,
            message: message ? String(message).trim() : undefined,
        });
        const populated = await EnrollmentRequest_1.default.findById(request._id).populate({
            path: 'batchId',
            select: 'name subject standard organizationId',
            populate: { path: 'organizationId', select: 'name' },
        });
        (0, apiResponse_1.sendSuccess)(res, populated, 'Join request submitted. Waiting for organization owner approval.', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.requestEnrollment = requestEnrollment;
// ─── GET /api/enroll/my-requests ────────────────────────────────────────────
const getMyEnrollmentRequests = async (req, res) => {
    try {
        const userId = req.user.userId;
        const requests = await EnrollmentRequest_1.default.find({ userId })
            .populate({
            path: 'batchId',
            select: 'name subject standard organizationId',
            populate: { path: 'organizationId', select: 'name' },
        })
            .sort({ createdAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, requests);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getMyEnrollmentRequests = getMyEnrollmentRequests;
// ─── GET /api/orgs/:orgId/requests ──────────────────────────────────────────
const getOrgEnrollmentRequests = async (req, res) => {
    try {
        const orgId = req.params.orgId || req.query.orgId;
        if (!orgId) {
            (0, apiResponse_1.sendError)(res, 'orgId is required', 400);
            return;
        }
        await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
        const batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
        const statusParam = req.query.status || 'PENDING';
        const filter = { batchId: { $in: batchIds } };
        if (['PENDING', 'APPROVED', 'REJECTED'].includes(statusParam)) {
            filter.status = statusParam;
        }
        const requests = await EnrollmentRequest_1.default.find(filter)
            .populate('userId', 'name email avatar designation')
            .populate('batchId', 'name subject standard')
            .sort({ createdAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, requests);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getOrgEnrollmentRequests = getOrgEnrollmentRequests;
// ─── PUT /api/enroll/requests/:id/approve ───────────────────────────────────
const approveEnrollmentRequest = async (req, res) => {
    try {
        const requestId = req.params.id;
        (0, authHelpers_1.assertValidObjectId)(requestId, 'request ID');
        const request = await EnrollmentRequest_1.default.findById(requestId);
        if (!request) {
            (0, apiResponse_1.sendError)(res, 'Enrollment request not found', 404);
            return;
        }
        if (request.status !== 'PENDING') {
            (0, apiResponse_1.sendError)(res, `Request has already been ${request.status.toLowerCase()}`, 400);
            return;
        }
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, request.batchId.toString());
        // Upsert enrollment (handles both new joins and re-joining after removal)
        const enrollment = await Enrollment_1.default.findOneAndUpdate({ userId: request.userId, batchId: request.batchId }, {
            role: request.role,
            status: 'ACTIVE',
            joinedAt: new Date(),
        }, { upsert: true, new: true, runValidators: true });
        request.status = 'APPROVED';
        request.reviewedBy = new mongoose_1.default.Types.ObjectId(req.user.userId);
        request.reviewedAt = new Date();
        await request.save();
        (0, apiResponse_1.sendSuccess)(res, { request, enrollment }, 'Enrollment request approved');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.approveEnrollmentRequest = approveEnrollmentRequest;
// ─── PUT /api/enroll/requests/:id/reject ────────────────────────────────────
const rejectEnrollmentRequest = async (req, res) => {
    try {
        const requestId = req.params.id;
        (0, authHelpers_1.assertValidObjectId)(requestId, 'request ID');
        const request = await EnrollmentRequest_1.default.findById(requestId);
        if (!request) {
            (0, apiResponse_1.sendError)(res, 'Enrollment request not found', 404);
            return;
        }
        if (request.status !== 'PENDING') {
            (0, apiResponse_1.sendError)(res, `Request has already been ${request.status.toLowerCase()}`, 400);
            return;
        }
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, request.batchId.toString());
        request.status = 'REJECTED';
        request.reviewedBy = new mongoose_1.default.Types.ObjectId(req.user.userId);
        request.reviewedAt = new Date();
        await request.save();
        (0, apiResponse_1.sendSuccess)(res, { request }, 'Enrollment request rejected');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.rejectEnrollmentRequest = rejectEnrollmentRequest;
// ─── GET /api/enroll/my-batches ─────────────────────────────────────────────
const getMyBatches = async (req, res) => {
    try {
        const userId = req.user.userId;
        const enrollments = await Enrollment_1.default.find({ userId, status: 'ACTIVE' })
            .populate({
            path: 'batchId',
            select: 'name standard subject totalCourseFee timetable organizationId',
            populate: { path: 'organizationId', select: 'name' },
        })
            .sort({ joinedAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, enrollments);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getMyBatches = getMyBatches;
// ─── POST /api/enroll/direct ────────────────────────────────────────────────
const directEnroll = async (req, res) => {
    try {
        const { userId, email, batchId, role } = req.body;
        if (!batchId || !role || (!userId && !email)) {
            (0, apiResponse_1.sendError)(res, 'batchId, role (TEACHER|STUDENT), and userId or email are required', 400);
            return;
        }
        if (role !== 'TEACHER' && role !== 'STUDENT') {
            (0, apiResponse_1.sendError)(res, 'role must be TEACHER or STUDENT', 400);
            return;
        }
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        let targetUser = null;
        if (userId) {
            (0, authHelpers_1.assertValidObjectId)(userId, 'user ID');
            targetUser = await User_1.default.findOne({ _id: userId, isActive: true });
        }
        else if (email) {
            targetUser = await User_1.default.findOne({ email: String(email).toLowerCase().trim(), isActive: true });
        }
        if (!targetUser) {
            (0, apiResponse_1.sendError)(res, 'User not found', 404);
            return;
        }
        const existingActive = await Enrollment_1.default.findOne({
            userId: targetUser._id,
            batchId,
            status: 'ACTIVE',
        });
        if (existingActive) {
            (0, apiResponse_1.sendError)(res, 'User is already actively enrolled in this batch', 409);
            return;
        }
        const enrollment = await Enrollment_1.default.findOneAndUpdate({ userId: targetUser._id, batchId }, { role, status: 'ACTIVE', joinedAt: new Date() }, { upsert: true, new: true, runValidators: true });
        // Resolve any pending request for this user + batch
        await EnrollmentRequest_1.default.updateMany({ userId: targetUser._id, batchId, status: 'PENDING' }, {
            status: 'APPROVED',
            reviewedBy: new mongoose_1.default.Types.ObjectId(req.user.userId),
            reviewedAt: new Date(),
        });
        (0, apiResponse_1.sendSuccess)(res, enrollment, 'User directly enrolled in batch', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.directEnroll = directEnroll;
// ─── DELETE /api/enroll/:enrollmentId ───────────────────────────────────────
const removeEnrollment = async (req, res) => {
    try {
        const enrollmentId = req.params.enrollmentId;
        (0, authHelpers_1.assertValidObjectId)(enrollmentId, 'enrollment ID');
        const enrollment = await Enrollment_1.default.findById(enrollmentId);
        if (!enrollment) {
            (0, apiResponse_1.sendError)(res, 'Enrollment not found', 404);
            return;
        }
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, enrollment.batchId.toString());
        enrollment.status = 'REMOVED';
        await enrollment.save();
        (0, apiResponse_1.sendSuccess)(res, null, 'Member removed from batch');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.removeEnrollment = removeEnrollment;
//# sourceMappingURL=enrollmentController.js.map