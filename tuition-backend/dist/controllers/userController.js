"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getUserById = exports.getAllUsers = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("../models/User"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const Session_1 = __importDefault(require("../models/Session"));
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
// ─── GET /api/users?orgId=...&role=TEACHER|STUDENT ──────────────────────────
// Lists users enrolled in batches of organizations owned by the requester.
const getAllUsers = async (req, res) => {
    try {
        const orgId = req.query.orgId;
        const role = req.query.role;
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
        const filter = {
            batchId: { $in: batchIds },
            status: 'ACTIVE',
        };
        if (role === 'TEACHER' || role === 'STUDENT') {
            filter.role = role;
        }
        const enrollments = await Enrollment_1.default.find(filter)
            .populate('userId', '-passwordHash')
            .populate('batchId', 'name subject standard')
            .sort({ joinedAt: -1 });
        // Group enrollments by unique user
        const userMap = new Map();
        for (const enrollment of enrollments) {
            const userDoc = enrollment.userId;
            if (!userDoc || !userDoc.isActive)
                continue;
            const uId = userDoc._id.toString();
            if (!userMap.has(uId)) {
                userMap.set(uId, {
                    user: userDoc.toObject(),
                    enrollments: [],
                });
            }
            userMap.get(uId).enrollments.push({
                enrollmentId: enrollment._id,
                batch: enrollment.batchId,
                role: enrollment.role,
                joinedAt: enrollment.joinedAt,
            });
        }
        const result = Array.from(userMap.values()).map((entry) => ({
            ...entry.user,
            enrollments: entry.enrollments,
        }));
        (0, apiResponse_1.sendSuccess)(res, result);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getAllUsers = getAllUsers;
// ─── GET /api/users/:id ─────────────────────────────────────────────────────
const getUserById = async (req, res) => {
    try {
        const id = req.params.id;
        (0, authHelpers_1.assertValidObjectId)(id, 'user ID');
        const requesterId = req.user.userId;
        if (requesterId !== id) {
            const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
            const batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
            const isMember = await Enrollment_1.default.exists({
                userId: id,
                batchId: { $in: batchIds },
                status: 'ACTIVE',
            });
            if (!isMember) {
                (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                return;
            }
        }
        const user = await User_1.default.findById(id).select('-passwordHash');
        if (!user) {
            (0, apiResponse_1.sendError)(res, 'User not found', 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, user);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getUserById = getUserById;
// ─── PUT /api/users/:id ─────────────────────────────────────────────────────
const updateUser = async (req, res) => {
    try {
        const id = req.params.id;
        (0, authHelpers_1.assertValidObjectId)(id, 'user ID');
        const requesterId = req.user.userId;
        const isSelf = requesterId === id;
        if (!isSelf) {
            const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
            const batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
            const isMember = await Enrollment_1.default.exists({
                userId: id,
                batchId: { $in: batchIds },
                status: 'ACTIVE',
            });
            if (!isMember) {
                (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                return;
            }
        }
        const { name, designation, hourlyRate, studentDetails, password } = req.body;
        const updates = {};
        if (designation !== undefined)
            updates.designation = designation;
        if (studentDetails !== undefined) {
            updates.studentDetails = {
                ...(studentDetails.feePaymentType && { feePaymentType: studentDetails.feePaymentType }),
                ...(studentDetails.parentContact !== undefined && {
                    parentContact: studentDetails.parentContact,
                }),
            };
        }
        // Only the user themselves can change their name or password
        if (isSelf) {
            if (name !== undefined && String(name).trim()) {
                updates.name = String(name).trim();
            }
            if (password !== undefined) {
                if (String(password).length < 6) {
                    (0, apiResponse_1.sendError)(res, 'Password must be at least 6 characters long', 400);
                    return;
                }
                updates.passwordHash = await bcryptjs_1.default.hash(String(password), 12);
            }
        }
        // Org owner can update hourlyRate for their enrolled teachers
        if (hourlyRate !== undefined) {
            updates.hourlyRate = Number(hourlyRate);
        }
        const user = await User_1.default.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).select('-passwordHash');
        if (!user) {
            (0, apiResponse_1.sendError)(res, 'User not found', 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, user, 'User updated');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.updateUser = updateUser;
// ─── DELETE /api/users/:id ──────────────────────────────────────────────────
// Self: deactivates account and revokes sessions.
// Org Owner: removes user's enrollments from owner's organization(s) without destroying their global account.
const deleteUser = async (req, res) => {
    try {
        const id = req.params.id;
        const orgId = req.query.orgId;
        (0, authHelpers_1.assertValidObjectId)(id, 'user ID');
        const requesterId = req.user.userId;
        if (requesterId === id) {
            const user = await User_1.default.findByIdAndUpdate(id, { isActive: false }, { new: true });
            if (!user) {
                (0, apiResponse_1.sendError)(res, 'User not found', 404);
                return;
            }
            await Session_1.default.updateMany({ userId: id, revoked: false }, { revoked: true });
            (0, apiResponse_1.sendSuccess)(res, null, 'Account deactivated');
            return;
        }
        let batchIds = [];
        if (orgId) {
            await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
            batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
        }
        else {
            const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
            if (ownedOrgIds.length === 0) {
                (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                return;
            }
            batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
        }
        const result = await Enrollment_1.default.updateMany({ userId: id, batchId: { $in: batchIds }, status: 'ACTIVE' }, { status: 'REMOVED' });
        if (result.modifiedCount === 0) {
            (0, apiResponse_1.sendError)(res, 'User is not actively enrolled in your organization', 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, null, 'User removed from your organization batches');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.deleteUser = deleteUser;
//# sourceMappingURL=userController.js.map