import { Response } from 'express';
import mongoose from 'mongoose';
import Organization, { IOrganization } from '../models/Organization';
import Batch, { IBatch } from '../models/Batch';
import Enrollment, { IEnrollment, EnrollmentRole } from '../models/Enrollment';
import { sendError } from './apiResponse';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export const handleControllerError = (
  res: Response,
  err: unknown,
  fallbackMessage = 'Server error'
): void => {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }
  console.error('❌ Controller Error:', err);
  sendError(res, fallbackMessage, 500);
};

export const assertValidObjectId = (id: string, label = 'ID'): void => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

/**
 * Verifies that `orgId` exists and is owned by `userId`.
 */
export const assertOrgOwner = async (
  userId: string,
  orgId: string
): Promise<IOrganization> => {
  assertValidObjectId(orgId, 'organization ID');

  const org = await Organization.findOne({ _id: orgId, isActive: true });
  if (!org) {
    throw new AppError('Organization not found', 404);
  }

  if (org.ownerId.toString() !== userId) {
    throw new AppError('Access denied. You are not the owner of this organization.', 403);
  }

  return org;
};

/**
 * Verifies that `batchId` exists and `userId` owns its parent organization.
 */
export const assertBatchOrgOwner = async (
  userId: string,
  batchId: string
): Promise<{ batch: IBatch; org: IOrganization }> => {
  assertValidObjectId(batchId, 'batch ID');

  const batch = await Batch.findById(batchId);
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  const org = await assertOrgOwner(userId, batch.organizationId.toString());
  return { batch, org };
};

/**
 * Verifies that `userId` has an ACTIVE enrollment in `batchId` with one of `roles`.
 */
export const assertBatchRole = async (
  userId: string,
  batchId: string,
  ...roles: EnrollmentRole[]
): Promise<IEnrollment> => {
  assertValidObjectId(batchId, 'batch ID');

  const filter: Record<string, unknown> = {
    userId,
    batchId,
    status: 'ACTIVE',
  };
  if (roles.length > 0) {
    filter.role = { $in: roles };
  }

  const enrollment = await Enrollment.findOne(filter);
  if (!enrollment) {
    const roleDesc = roles.length > 0 ? roles.join(' or ') : 'member';
    throw new AppError(`Access denied. Required batch role: ${roleDesc}.`, 403);
  }

  return enrollment;
};

/**
 * Verifies that `userId` either owns the parent org OR is actively enrolled in `batchId`.
 */
export const assertBatchAccess = async (
  userId: string,
  batchId: string
): Promise<{ batch: IBatch; accessType: 'OWNER' | EnrollmentRole }> => {
  assertValidObjectId(batchId, 'batch ID');

  const batch = await Batch.findById(batchId);
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  const org = await Organization.findOne({
    _id: batch.organizationId,
    ownerId: userId,
    isActive: true,
  });

  if (org) {
    return { batch, accessType: 'OWNER' };
  }

  const enrollment = await Enrollment.findOne({
    userId,
    batchId,
    status: 'ACTIVE',
  });

  if (!enrollment) {
    throw new AppError('Access denied. You are not a member or owner of this batch.', 403);
  }

  return { batch, accessType: enrollment.role };
};

/**
 * Returns IDs of all active organizations owned by `userId`.
 */
export const getOwnedOrgIds = async (userId: string): Promise<mongoose.Types.ObjectId[]> => {
  const orgs = await Organization.find({ ownerId: userId, isActive: true }).select('_id');
  return orgs.map((o) => o._id);
};

/**
 * Returns IDs of all batches belonging to `orgId`.
 */
export const getOrgBatchIds = async (orgId: string): Promise<mongoose.Types.ObjectId[]> => {
  assertValidObjectId(orgId, 'organization ID');
  const batches = await Batch.find({ organizationId: orgId }).select('_id');
  return batches.map((b) => b._id);
};
