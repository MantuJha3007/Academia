import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import Organization, { IOrganization } from '../models/Organization';
import Batch from '../models/Batch';
import Enrollment, { IEnrollment, EnrollmentRole } from '../models/Enrollment';
import {
  assertOrgOwner,
  assertBatchRole,
  handleControllerError,
  assertValidObjectId,
} from '../utils/authHelpers';
import { sendError } from '../utils/apiResponse';

export interface OrgRequest extends AuthRequest {
  organization?: IOrganization;
  enrollment?: IEnrollment;
}

/**
 * Middleware: ensures the authenticated user owns the organization
 * identified by `orgIdParam` (checked in params, body, or query).
 */
export const requireOrgOwner = (orgIdParam = 'orgId') => {
  return async (req: OrgRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.userId) {
        sendError(res, 'Not authenticated', 401);
        return;
      }

      const rawOrgId =
        (req.params[orgIdParam] as string) ||
        (req.body?.[orgIdParam] as string) ||
        (req.query?.[orgIdParam] as string);

      if (!rawOrgId) {
        sendError(res, `${orgIdParam} is required`, 400);
        return;
      }

      const org = await assertOrgOwner(req.user.userId, rawOrgId);
      req.organization = org;
      next();
    } catch (err) {
      handleControllerError(res, err);
    }
  };
};

/**
 * Middleware: ensures the authenticated user has an ACTIVE enrollment
 * in the batch identified by `batchIdParam` with one of the given `roles`.
 */
export const requireBatchRole = (batchIdParam = 'batchId', ...roles: EnrollmentRole[]) => {
  return async (req: OrgRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.userId) {
        sendError(res, 'Not authenticated', 401);
        return;
      }

      const rawBatchId =
        (req.params[batchIdParam] as string) ||
        (req.body?.[batchIdParam] as string) ||
        (req.query?.[batchIdParam] as string);

      if (!rawBatchId) {
        sendError(res, `${batchIdParam} is required`, 400);
        return;
      }

      const enrollment = await assertBatchRole(req.user.userId, rawBatchId, ...roles);
      req.enrollment = enrollment;
      next();
    } catch (err) {
      handleControllerError(res, err);
    }
  };
};

/**
 * Middleware: ensures the authenticated user owns the organization
 * OR has at least one ACTIVE enrollment in any batch belonging to it.
 */
export const requireOrgMemberOrOwner = (orgIdParam = 'orgId') => {
  return async (req: OrgRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.userId) {
        sendError(res, 'Not authenticated', 401);
        return;
      }

      const orgId = (req.params[orgIdParam] as string) || (req.query?.[orgIdParam] as string);
      assertValidObjectId(orgId, 'organization ID');

      const org = await Organization.findOne({ _id: orgId, isActive: true });
      if (!org) {
        sendError(res, 'Organization not found', 404);
        return;
      }

      if (org.ownerId.toString() === req.user.userId) {
        req.organization = org;
        next();
        return;
      }

      const batchIds = await Batch.distinct('_id', { organizationId: org._id });
      const enrollment = await Enrollment.findOne({
        userId: req.user.userId,
        batchId: { $in: batchIds },
        status: 'ACTIVE',
      });

      if (!enrollment) {
        sendError(res, 'Access denied. You do not belong to this organization.', 403);
        return;
      }

      req.organization = org;
      req.enrollment = enrollment;
      next();
    } catch (err) {
      handleControllerError(res, err);
    }
  };
};
