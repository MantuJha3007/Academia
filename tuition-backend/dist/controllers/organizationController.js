"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrganizationDashboard = exports.getOrganizationMembers = exports.deactivateOrganization = exports.updateOrganization = exports.getOrganizationById = exports.getMyOrganizations = exports.createOrganization = void 0;
const Organization_1 = __importDefault(require("../models/Organization"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const EnrollmentRequest_1 = __importDefault(require("../models/EnrollmentRequest"));
const Fee_1 = __importDefault(require("../models/Fee"));
const Leave_1 = __importDefault(require("../models/Leave"));
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
const profitCalcService_1 = require("../services/profitCalcService");
// ─── POST /api/orgs ─────────────────────────────────────────────────────────
const createOrganization = async (req, res) => {
    try {
        const { name, description } = req.body;
        const ownerId = req.user.userId;
        if (!name || !String(name).trim()) {
            (0, apiResponse_1.sendError)(res, 'Organization name is required', 400);
            return;
        }
        const org = await Organization_1.default.create({
            name: String(name).trim(),
            description: description ? String(description).trim() : undefined,
            ownerId,
        });
        (0, apiResponse_1.sendSuccess)(res, org, 'Organization created successfully', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.createOrganization = createOrganization;
// ─── GET /api/orgs/mine ─────────────────────────────────────────────────────
const getMyOrganizations = async (req, res) => {
    try {
        const ownerId = req.user.userId;
        const orgs = await Organization_1.default.find({ ownerId, isActive: true }).sort({ createdAt: -1 });
        const enriched = await Promise.all(orgs.map(async (org) => {
            const batchIds = await Batch_1.default.distinct('_id', { organizationId: org._id });
            const pendingRequestsCount = await EnrollmentRequest_1.default.countDocuments({
                batchId: { $in: batchIds },
                status: 'PENDING',
            });
            return {
                ...org.toObject(),
                batchCount: batchIds.length,
                pendingRequestsCount,
            };
        }));
        (0, apiResponse_1.sendSuccess)(res, enriched);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getMyOrganizations = getMyOrganizations;
// ─── GET /api/orgs/:orgId ───────────────────────────────────────────────────
const getOrganizationById = async (req, res) => {
    try {
        const org = req.organization;
        const isOwner = org.ownerId.toString() === req.user.userId;
        (0, apiResponse_1.sendSuccess)(res, {
            organization: org,
            isOwner,
        });
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getOrganizationById = getOrganizationById;
// ─── PUT /api/orgs/:orgId ───────────────────────────────────────────────────
const updateOrganization = async (req, res) => {
    try {
        const orgId = req.params.orgId;
        const { name, description } = req.body;
        const updates = {};
        if (name !== undefined) {
            if (!String(name).trim()) {
                (0, apiResponse_1.sendError)(res, 'Organization name cannot be empty', 400);
                return;
            }
            updates.name = String(name).trim();
        }
        if (description !== undefined) {
            updates.description = String(description).trim();
        }
        const updated = await Organization_1.default.findByIdAndUpdate(orgId, updates, {
            new: true,
            runValidators: true,
        });
        (0, apiResponse_1.sendSuccess)(res, updated, 'Organization updated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.updateOrganization = updateOrganization;
// ─── DELETE /api/orgs/:orgId ────────────────────────────────────────────────
const deactivateOrganization = async (req, res) => {
    try {
        const orgId = req.params.orgId;
        await Organization_1.default.findByIdAndUpdate(orgId, { isActive: false });
        (0, apiResponse_1.sendSuccess)(res, null, 'Organization deactivated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.deactivateOrganization = deactivateOrganization;
// ─── GET /api/orgs/:orgId/members ───────────────────────────────────────────
const getOrganizationMembers = async (req, res) => {
    try {
        const orgId = req.params.orgId;
        const { role, batchId } = req.query;
        let batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
        if (batchId) {
            (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
            const requestedId = batchId;
            const belongsToOrg = batchIds.some((id) => id.toString() === requestedId);
            if (!belongsToOrg) {
                (0, apiResponse_1.sendError)(res, 'Batch does not belong to this organization', 404);
                return;
            }
            batchIds = batchIds.filter((id) => id.toString() === requestedId);
        }
        const filter = {
            batchId: { $in: batchIds },
            status: 'ACTIVE',
        };
        if (role === 'TEACHER' || role === 'STUDENT') {
            filter.role = role;
        }
        const enrollments = await Enrollment_1.default.find(filter)
            .populate('userId', 'name email avatar designation hourlyRate studentDetails isActive')
            .populate('batchId', 'name subject standard')
            .sort({ joinedAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, enrollments);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getOrganizationMembers = getOrganizationMembers;
// ─── GET /api/orgs/:orgId/dashboard ─────────────────────────────────────────
const getOrganizationDashboard = async (req, res) => {
    try {
        const orgId = req.params.orgId;
        const org = await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
        const batches = await Batch_1.default.find({ organizationId: org._id });
        const batchIds = batches.map((b) => b._id);
        const [activeEnrollments, pendingRequestsCount, pendingFees] = await Promise.all([
            Enrollment_1.default.find({ batchId: { $in: batchIds }, status: 'ACTIVE' }).select('userId role'),
            EnrollmentRequest_1.default.countDocuments({ batchId: { $in: batchIds }, status: 'PENDING' }),
            Fee_1.default.aggregate([
                { $match: { batchId: { $in: batchIds }, status: 'PENDING' } },
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]),
        ]);
        const teacherIds = new Set();
        const studentIds = new Set();
        for (const e of activeEnrollments) {
            if (e.role === 'TEACHER')
                teacherIds.add(e.userId.toString());
            if (e.role === 'STUDENT')
                studentIds.add(e.userId.toString());
        }
        const teacherObjectIds = Array.from(teacherIds);
        const pendingLeavesCount = await Leave_1.default.countDocuments({
            teacherId: { $in: teacherObjectIds },
            status: 'PENDING',
        });
        const now = new Date();
        const monthlyProfit = await (0, profitCalcService_1.calculateMonthlyProfit)(now.getFullYear(), now.getMonth() + 1, orgId, batchIds);
        (0, apiResponse_1.sendSuccess)(res, {
            organization: org,
            stats: {
                totalBatches: batches.length,
                totalTeachers: teacherIds.size,
                totalStudents: studentIds.size,
                pendingRequestsCount,
                pendingLeavesCount,
                pendingFeesTotal: pendingFees[0]?.total || 0,
                pendingFeesCount: pendingFees[0]?.count || 0,
            },
            monthlyProfit,
        });
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getOrganizationDashboard = getOrganizationDashboard;
//# sourceMappingURL=organizationController.js.map