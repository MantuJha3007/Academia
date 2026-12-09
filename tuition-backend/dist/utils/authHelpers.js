"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrgBatchIds = exports.getOwnedOrgIds = exports.assertBatchAccess = exports.assertBatchRole = exports.assertBatchOrgOwner = exports.assertOrgOwner = exports.assertValidObjectId = exports.handleControllerError = exports.AppError = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Organization_1 = __importDefault(require("../models/Organization"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const apiResponse_1 = require("./apiResponse");
class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
const handleControllerError = (res, err, fallbackMessage = 'Server error') => {
    if (err instanceof AppError) {
        (0, apiResponse_1.sendError)(res, err.message, err.statusCode);
        return;
    }
    console.error('❌ Controller Error:', err);
    (0, apiResponse_1.sendError)(res, fallbackMessage, 500);
};
exports.handleControllerError = handleControllerError;
const assertValidObjectId = (id, label = 'ID') => {
    if (!id || !mongoose_1.default.Types.ObjectId.isValid(id)) {
        throw new AppError(`Invalid ${label}`, 400);
    }
};
exports.assertValidObjectId = assertValidObjectId;
/**
 * Verifies that `orgId` exists and is owned by `userId`.
 */
const assertOrgOwner = async (userId, orgId) => {
    (0, exports.assertValidObjectId)(orgId, 'organization ID');
    const org = await Organization_1.default.findOne({ _id: orgId, isActive: true });
    if (!org) {
        throw new AppError('Organization not found', 404);
    }
    if (org.ownerId.toString() !== userId) {
        throw new AppError('Access denied. You are not the owner of this organization.', 403);
    }
    return org;
};
exports.assertOrgOwner = assertOrgOwner;
/**
 * Verifies that `batchId` exists and `userId` owns its parent organization.
 */
const assertBatchOrgOwner = async (userId, batchId) => {
    (0, exports.assertValidObjectId)(batchId, 'batch ID');
    const batch = await Batch_1.default.findById(batchId);
    if (!batch) {
        throw new AppError('Batch not found', 404);
    }
    const org = await (0, exports.assertOrgOwner)(userId, batch.organizationId.toString());
    return { batch, org };
};
exports.assertBatchOrgOwner = assertBatchOrgOwner;
/**
 * Verifies that `userId` has an ACTIVE enrollment in `batchId` with one of `roles`.
 */
const assertBatchRole = async (userId, batchId, ...roles) => {
    (0, exports.assertValidObjectId)(batchId, 'batch ID');
    const filter = {
        userId,
        batchId,
        status: 'ACTIVE',
    };
    if (roles.length > 0) {
        filter.role = { $in: roles };
    }
    const enrollment = await Enrollment_1.default.findOne(filter);
    if (!enrollment) {
        const roleDesc = roles.length > 0 ? roles.join(' or ') : 'member';
        throw new AppError(`Access denied. Required batch role: ${roleDesc}.`, 403);
    }
    return enrollment;
};
exports.assertBatchRole = assertBatchRole;
/**
 * Verifies that `userId` either owns the parent org OR is actively enrolled in `batchId`.
 */
const assertBatchAccess = async (userId, batchId) => {
    (0, exports.assertValidObjectId)(batchId, 'batch ID');
    const batch = await Batch_1.default.findById(batchId);
    if (!batch) {
        throw new AppError('Batch not found', 404);
    }
    const org = await Organization_1.default.findOne({
        _id: batch.organizationId,
        ownerId: userId,
        isActive: true,
    });
    if (org) {
        return { batch, accessType: 'OWNER' };
    }
    const enrollment = await Enrollment_1.default.findOne({
        userId,
        batchId,
        status: 'ACTIVE',
    });
    if (!enrollment) {
        throw new AppError('Access denied. You are not a member or owner of this batch.', 403);
    }
    return { batch, accessType: enrollment.role };
};
exports.assertBatchAccess = assertBatchAccess;
/**
 * Returns IDs of all active organizations owned by `userId`.
 */
const getOwnedOrgIds = async (userId) => {
    const orgs = await Organization_1.default.find({ ownerId: userId, isActive: true }).select('_id');
    return orgs.map((o) => o._id);
};
exports.getOwnedOrgIds = getOwnedOrgIds;
/**
 * Returns IDs of all batches belonging to `orgId`.
 */
const getOrgBatchIds = async (orgId) => {
    (0, exports.assertValidObjectId)(orgId, 'organization ID');
    const batches = await Batch_1.default.find({ organizationId: orgId }).select('_id');
    return batches.map((b) => b._id);
};
exports.getOrgBatchIds = getOrgBatchIds;
//# sourceMappingURL=authHelpers.js.map