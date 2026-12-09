import { Response } from 'express';
import mongoose from 'mongoose';
import { IOrganization } from '../models/Organization';
import { IBatch } from '../models/Batch';
import { IEnrollment, EnrollmentRole } from '../models/Enrollment';
export declare class AppError extends Error {
    statusCode: number;
    constructor(message: string, statusCode?: number);
}
export declare const handleControllerError: (res: Response, err: unknown, fallbackMessage?: string) => void;
export declare const assertValidObjectId: (id: string, label?: string) => void;
/**
 * Verifies that `orgId` exists and is owned by `userId`.
 */
export declare const assertOrgOwner: (userId: string, orgId: string) => Promise<IOrganization>;
/**
 * Verifies that `batchId` exists and `userId` owns its parent organization.
 */
export declare const assertBatchOrgOwner: (userId: string, batchId: string) => Promise<{
    batch: IBatch;
    org: IOrganization;
}>;
/**
 * Verifies that `userId` has an ACTIVE enrollment in `batchId` with one of `roles`.
 */
export declare const assertBatchRole: (userId: string, batchId: string, ...roles: EnrollmentRole[]) => Promise<IEnrollment>;
/**
 * Verifies that `userId` either owns the parent org OR is actively enrolled in `batchId`.
 */
export declare const assertBatchAccess: (userId: string, batchId: string) => Promise<{
    batch: IBatch;
    accessType: 'OWNER' | EnrollmentRole;
}>;
/**
 * Returns IDs of all active organizations owned by `userId`.
 */
export declare const getOwnedOrgIds: (userId: string) => Promise<mongoose.Types.ObjectId[]>;
/**
 * Returns IDs of all batches belonging to `orgId`.
 */
export declare const getOrgBatchIds: (orgId: string) => Promise<mongoose.Types.ObjectId[]>;
//# sourceMappingURL=authHelpers.d.ts.map