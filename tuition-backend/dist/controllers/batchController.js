"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleInviteCode = exports.regenerateInviteCode = exports.updateTimetable = exports.updateBatch = exports.getBatchById = exports.getAllBatches = exports.getOrgBatches = exports.createBatch = void 0;
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const Organization_1 = __importDefault(require("../models/Organization"));
const apiResponse_1 = require("../utils/apiResponse");
const inviteCode_1 = require("../utils/inviteCode");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/orgs/:orgId/batches (or POST /api/batches/create) ────────────
const createBatch = async (req, res) => {
    try {
        const orgId = req.params.orgId || req.body.organizationId;
        const { name, standard, subject, totalCourseFee, timetable } = req.body;
        if (!orgId) {
            (0, apiResponse_1.sendError)(res, 'organizationId is required', 400);
            return;
        }
        await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
        if (!name || !standard || !subject || totalCourseFee === undefined) {
            (0, apiResponse_1.sendError)(res, 'name, standard, subject, totalCourseFee are required', 400);
            return;
        }
        const inviteCode = await (0, inviteCode_1.generateInviteCode)(String(subject));
        const batch = await Batch_1.default.create({
            organizationId: orgId,
            name: String(name).trim(),
            standard: String(standard).trim(),
            subject: String(subject).trim(),
            totalCourseFee: Number(totalCourseFee),
            timetable: Array.isArray(timetable) ? timetable : [],
            inviteCode,
            inviteCodeActive: true,
        });
        (0, apiResponse_1.sendSuccess)(res, batch, 'Batch created', 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.createBatch = createBatch;
// ─── GET /api/orgs/:orgId/batches ───────────────────────────────────────────
const getOrgBatches = async (req, res) => {
    try {
        const orgId = req.params.orgId;
        await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
        const batches = await Batch_1.default.find({ organizationId: orgId }).sort({ createdAt: -1 });
        const enriched = await Promise.all(batches.map(async (batch) => {
            const [teacherCount, studentCount] = await Promise.all([
                Enrollment_1.default.countDocuments({ batchId: batch._id, role: 'TEACHER', status: 'ACTIVE' }),
                Enrollment_1.default.countDocuments({ batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' }),
            ]);
            return {
                ...batch.toObject(),
                teacherCount,
                studentCount,
            };
        }));
        (0, apiResponse_1.sendSuccess)(res, enriched);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getOrgBatches = getOrgBatches;
// ─── GET /api/batches ───────────────────────────────────────────────────────
// Returns all batches the logged-in user owns or is actively enrolled in.
const getAllBatches = async (req, res) => {
    try {
        const userId = req.user.userId;
        const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(userId);
        const [ownedBatches, enrollments] = await Promise.all([
            Batch_1.default.find({ organizationId: { $in: ownedOrgIds } })
                .populate('organizationId', 'name')
                .sort({ createdAt: -1 }),
            Enrollment_1.default.find({ userId, status: 'ACTIVE' })
                .populate({
                path: 'batchId',
                populate: { path: 'organizationId', select: 'name' },
            })
                .sort({ joinedAt: -1 }),
        ]);
        const batchMap = new Map();
        for (const batch of ownedBatches) {
            batchMap.set(batch._id.toString(), {
                ...batch.toObject(),
                myRole: 'OWNER',
            });
        }
        for (const enrollment of enrollments) {
            const batch = enrollment.batchId;
            if (!batch)
                continue;
            const id = batch._id.toString();
            if (!batchMap.has(id)) {
                const batchObj = batch.toObject();
                // Hide admin inviteCode for non-owners
                delete batchObj.inviteCode;
                batchMap.set(id, {
                    ...batchObj,
                    myRole: enrollment.role,
                });
            }
        }
        (0, apiResponse_1.sendSuccess)(res, Array.from(batchMap.values()));
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getAllBatches = getAllBatches;
// ─── GET /api/batches/:id ───────────────────────────────────────────────────
const getBatchById = async (req, res) => {
    try {
        const batchId = req.params.id;
        const { batch, accessType } = await (0, authHelpers_1.assertBatchAccess)(req.user.userId, batchId);
        const populatedBatch = await Batch_1.default.findById(batch._id).populate('organizationId', 'name ownerId');
        const enrollments = await Enrollment_1.default.find({ batchId: batch._id, status: 'ACTIVE' }).populate('userId', 'name email avatar designation hourlyRate studentDetails');
        const teachers = enrollments
            .filter((e) => e.role === 'TEACHER')
            .map((e) => ({
            enrollmentId: e._id,
            joinedAt: e.joinedAt,
            user: e.userId,
        }));
        const students = enrollments
            .filter((e) => e.role === 'STUDENT')
            .map((e) => ({
            enrollmentId: e._id,
            joinedAt: e.joinedAt,
            user: e.userId,
        }));
        const batchObj = populatedBatch ? populatedBatch.toObject() : batch.toObject();
        if (accessType !== 'OWNER') {
            delete batchObj.inviteCode;
        }
        (0, apiResponse_1.sendSuccess)(res, {
            batch: batchObj,
            teachers,
            students,
            myRole: accessType,
        });
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getBatchById = getBatchById;
// ─── PUT /api/batches/:id ───────────────────────────────────────────────────
const updateBatch = async (req, res) => {
    try {
        const batchId = req.params.id;
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        const { name, standard, subject, totalCourseFee, timetable } = req.body;
        const updates = {};
        if (name !== undefined)
            updates.name = String(name).trim();
        if (standard !== undefined)
            updates.standard = String(standard).trim();
        if (subject !== undefined)
            updates.subject = String(subject).trim();
        if (totalCourseFee !== undefined)
            updates.totalCourseFee = Number(totalCourseFee);
        if (timetable !== undefined) {
            if (!Array.isArray(timetable)) {
                (0, apiResponse_1.sendError)(res, 'timetable must be an array', 400);
                return;
            }
            updates.timetable = timetable;
        }
        const batch = await Batch_1.default.findByIdAndUpdate(batchId, updates, {
            new: true,
            runValidators: true,
        });
        (0, apiResponse_1.sendSuccess)(res, batch, 'Batch updated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.updateBatch = updateBatch;
// ─── PUT /api/batches/:id/timetable ─────────────────────────────────────────
const updateTimetable = async (req, res) => {
    try {
        const batchId = req.params.id;
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        const { timetable } = req.body;
        if (!Array.isArray(timetable)) {
            (0, apiResponse_1.sendError)(res, 'timetable must be an array', 400);
            return;
        }
        const batch = await Batch_1.default.findByIdAndUpdate(batchId, { timetable }, { new: true, runValidators: true });
        (0, apiResponse_1.sendSuccess)(res, batch, 'Timetable updated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.updateTimetable = updateTimetable;
// ─── POST /api/batches/:id/regenerate-code ──────────────────────────────────
const regenerateInviteCode = async (req, res) => {
    try {
        const batchId = req.params.id;
        const { batch } = await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        batch.inviteCode = await (0, inviteCode_1.generateInviteCode)(batch.subject);
        batch.inviteCodeActive = true;
        await batch.save();
        (0, apiResponse_1.sendSuccess)(res, { inviteCode: batch.inviteCode, inviteCodeActive: batch.inviteCodeActive }, 'Invite code regenerated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.regenerateInviteCode = regenerateInviteCode;
// ─── PATCH /api/batches/:id/toggle-code ─────────────────────────────────────
const toggleInviteCode = async (req, res) => {
    try {
        const batchId = req.params.id;
        const { batch } = await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        batch.inviteCodeActive =
            typeof req.body.active === 'boolean' ? req.body.active : !batch.inviteCodeActive;
        await batch.save();
        (0, apiResponse_1.sendSuccess)(res, { inviteCode: batch.inviteCode, inviteCodeActive: batch.inviteCodeActive }, `Invite code ${batch.inviteCodeActive ? 'activated' : 'deactivated'}`);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.toggleInviteCode = toggleInviteCode;
// Ensure Organization model stays registered even if imported indirectly
void Organization_1.default;
//# sourceMappingURL=batchController.js.map