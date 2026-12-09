"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireOrgMemberOrOwner = exports.requireBatchRole = exports.requireOrgOwner = void 0;
const Organization_1 = __importDefault(require("../models/Organization"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const authHelpers_1 = require("../utils/authHelpers");
const apiResponse_1 = require("../utils/apiResponse");
/**
 * Middleware: ensures the authenticated user owns the organization
 * identified by `orgIdParam` (checked in params, body, or query).
 */
const requireOrgOwner = (orgIdParam = 'orgId') => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                (0, apiResponse_1.sendError)(res, 'Not authenticated', 401);
                return;
            }
            const rawOrgId = req.params[orgIdParam] ||
                req.body?.[orgIdParam] ||
                req.query?.[orgIdParam];
            if (!rawOrgId) {
                (0, apiResponse_1.sendError)(res, `${orgIdParam} is required`, 400);
                return;
            }
            const org = await (0, authHelpers_1.assertOrgOwner)(req.user.userId, rawOrgId);
            req.organization = org;
            next();
        }
        catch (err) {
            (0, authHelpers_1.handleControllerError)(res, err);
        }
    };
};
exports.requireOrgOwner = requireOrgOwner;
/**
 * Middleware: ensures the authenticated user has an ACTIVE enrollment
 * in the batch identified by `batchIdParam` with one of the given `roles`.
 */
const requireBatchRole = (batchIdParam = 'batchId', ...roles) => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                (0, apiResponse_1.sendError)(res, 'Not authenticated', 401);
                return;
            }
            const rawBatchId = req.params[batchIdParam] ||
                req.body?.[batchIdParam] ||
                req.query?.[batchIdParam];
            if (!rawBatchId) {
                (0, apiResponse_1.sendError)(res, `${batchIdParam} is required`, 400);
                return;
            }
            const enrollment = await (0, authHelpers_1.assertBatchRole)(req.user.userId, rawBatchId, ...roles);
            req.enrollment = enrollment;
            next();
        }
        catch (err) {
            (0, authHelpers_1.handleControllerError)(res, err);
        }
    };
};
exports.requireBatchRole = requireBatchRole;
/**
 * Middleware: ensures the authenticated user owns the organization
 * OR has at least one ACTIVE enrollment in any batch belonging to it.
 */
const requireOrgMemberOrOwner = (orgIdParam = 'orgId') => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                (0, apiResponse_1.sendError)(res, 'Not authenticated', 401);
                return;
            }
            const orgId = req.params[orgIdParam] || req.query?.[orgIdParam];
            (0, authHelpers_1.assertValidObjectId)(orgId, 'organization ID');
            const org = await Organization_1.default.findOne({ _id: orgId, isActive: true });
            if (!org) {
                (0, apiResponse_1.sendError)(res, 'Organization not found', 404);
                return;
            }
            if (org.ownerId.toString() === req.user.userId) {
                req.organization = org;
                next();
                return;
            }
            const batchIds = await Batch_1.default.distinct('_id', { organizationId: org._id });
            const enrollment = await Enrollment_1.default.findOne({
                userId: req.user.userId,
                batchId: { $in: batchIds },
                status: 'ACTIVE',
            });
            if (!enrollment) {
                (0, apiResponse_1.sendError)(res, 'Access denied. You do not belong to this organization.', 403);
                return;
            }
            req.organization = org;
            req.enrollment = enrollment;
            next();
        }
        catch (err) {
            (0, authHelpers_1.handleControllerError)(res, err);
        }
    };
};
exports.requireOrgMemberOrOwner = requireOrgMemberOrOwner;
//# sourceMappingURL=orgGuard.js.map