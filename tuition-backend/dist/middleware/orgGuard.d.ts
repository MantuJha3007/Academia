import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { IOrganization } from '../models/Organization';
import { IEnrollment, EnrollmentRole } from '../models/Enrollment';
export interface OrgRequest extends AuthRequest {
    organization?: IOrganization;
    enrollment?: IEnrollment;
}
/**
 * Middleware: ensures the authenticated user owns the organization
 * identified by `orgIdParam` (checked in params, body, or query).
 */
export declare const requireOrgOwner: (orgIdParam?: string) => (req: OrgRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware: ensures the authenticated user has an ACTIVE enrollment
 * in the batch identified by `batchIdParam` with one of the given `roles`.
 */
export declare const requireBatchRole: (batchIdParam?: string, ...roles: EnrollmentRole[]) => (req: OrgRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware: ensures the authenticated user owns the organization
 * OR has at least one ACTIVE enrollment in any batch belonging to it.
 */
export declare const requireOrgMemberOrOwner: (orgIdParam?: string) => (req: OrgRequest, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=orgGuard.d.ts.map