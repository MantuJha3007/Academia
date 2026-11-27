import { Response } from 'express';
import mongoose from 'mongoose';
import Batch from '../models/Batch';
import User from '../models/User';
import Enrollment from '../models/Enrollment';
import EnrollmentRequest from '../models/EnrollmentRequest';
import Organization from '../models/Organization';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertBatchOrgOwner,
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/enroll/request ───────────────────────────────────────────────
export const requestEnrollment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { inviteCode, role, message } = req.body;

    if (!inviteCode || !role) {
      sendError(res, 'inviteCode and role (TEACHER or STUDENT) are required', 400);
      return;
    }

    if (role !== 'TEACHER' && role !== 'STUDENT') {
      sendError(res, 'role must be TEACHER or STUDENT', 400);
      return;
    }

    const normalizedCode = String(inviteCode).trim().toUpperCase();
    const batch = await Batch.findOne({ inviteCode: normalizedCode });
    if (!batch) {
      sendError(res, 'Invalid invite code', 404);
      return;
    }

    const org = await Organization.findOne({ _id: batch.organizationId, isActive: true });
    if (!org) {
      sendError(res, 'This batch belongs to an inactive organization', 400);
      return;
    }

    if (!batch.inviteCodeActive) {
      sendError(res, 'This invite code is no longer active', 400);
      return;
    }

    // Check if already actively enrolled
    const existingEnrollment = await Enrollment.findOne({
      userId,
      batchId: batch._id,
      status: 'ACTIVE',
    });
    if (existingEnrollment) {
      sendError(res, 'You are already enrolled in this batch', 409);
      return;
    }

    // Check for duplicate pending request
    const existingPending = await EnrollmentRequest.findOne({
      userId,
      batchId: batch._id,
      status: 'PENDING',
    });
    if (existingPending) {
      sendError(res, 'You already have a pending request for this batch', 409);
      return;
    }

    const request = await EnrollmentRequest.create({
      userId,
      batchId: batch._id,
      role,
      status: 'PENDING',
      inviteCode: normalizedCode,
      message: message ? String(message).trim() : undefined,
    });

    const populated = await EnrollmentRequest.findById(request._id).populate({
      path: 'batchId',
      select: 'name subject standard organizationId',
      populate: { path: 'organizationId', select: 'name' },
    });

    sendSuccess(
      res,
      populated,
      'Join request submitted. Waiting for organization owner approval.',
      201
    );
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/enroll/my-requests ────────────────────────────────────────────
export const getMyEnrollmentRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const requests = await EnrollmentRequest.find({ userId })
      .populate({
        path: 'batchId',
        select: 'name subject standard organizationId',
        populate: { path: 'organizationId', select: 'name' },
      })
      .sort({ createdAt: -1 });

    sendSuccess(res, requests);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/:orgId/requests ──────────────────────────────────────────
export const getOrgEnrollmentRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = (req.params.orgId as string) || (req.query.orgId as string);
    if (!orgId) {
      sendError(res, 'orgId is required', 400);
      return;
    }

    await assertOrgOwner(req.user!.userId, orgId);
    const batchIds = await getOrgBatchIds(orgId);

    const statusParam = (req.query.status as string) || 'PENDING';
    const filter: Record<string, unknown> = { batchId: { $in: batchIds } };
    if (['PENDING', 'APPROVED', 'REJECTED'].includes(statusParam)) {
      filter.status = statusParam;
    }

    const requests = await EnrollmentRequest.find(filter)
      .populate('userId', 'name email avatar designation')
      .populate('batchId', 'name subject standard')
      .sort({ createdAt: -1 });

    sendSuccess(res, requests);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/enroll/requests/:id/approve ───────────────────────────────────
export const approveEnrollmentRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const requestId = req.params.id as string;
    assertValidObjectId(requestId, 'request ID');

    const request = await EnrollmentRequest.findById(requestId);
    if (!request) {
      sendError(res, 'Enrollment request not found', 404);
      return;
    }

    if (request.status !== 'PENDING') {
      sendError(res, `Request has already been ${request.status.toLowerCase()}`, 400);
      return;
    }

    await assertBatchOrgOwner(req.user!.userId, request.batchId.toString());

    // Upsert enrollment (handles both new joins and re-joining after removal)
    const enrollment = await Enrollment.findOneAndUpdate(
      { userId: request.userId, batchId: request.batchId },
      {
        role: request.role,
        status: 'ACTIVE',
        joinedAt: new Date(),
      },
      { upsert: true, new: true, runValidators: true }
    );

    request.status = 'APPROVED';
    request.reviewedBy = new mongoose.Types.ObjectId(req.user!.userId);
    request.reviewedAt = new Date();
    await request.save();

    sendSuccess(res, { request, enrollment }, 'Enrollment request approved');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/enroll/requests/:id/reject ────────────────────────────────────
export const rejectEnrollmentRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const requestId = req.params.id as string;
    assertValidObjectId(requestId, 'request ID');

    const request = await EnrollmentRequest.findById(requestId);
    if (!request) {
      sendError(res, 'Enrollment request not found', 404);
      return;
    }

    if (request.status !== 'PENDING') {
      sendError(res, `Request has already been ${request.status.toLowerCase()}`, 400);
      return;
    }

    await assertBatchOrgOwner(req.user!.userId, request.batchId.toString());

    request.status = 'REJECTED';
    request.reviewedBy = new mongoose.Types.ObjectId(req.user!.userId);
    request.reviewedAt = new Date();
    await request.save();

    sendSuccess(res, { request }, 'Enrollment request rejected');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/enroll/my-batches ─────────────────────────────────────────────
export const getMyBatches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const enrollments = await Enrollment.find({ userId, status: 'ACTIVE' })
      .populate({
        path: 'batchId',
        select: 'name standard subject totalCourseFee timetable organizationId',
        populate: { path: 'organizationId', select: 'name' },
      })
      .sort({ joinedAt: -1 });

    sendSuccess(res, enrollments);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── POST /api/enroll/direct ────────────────────────────────────────────────
export const directEnroll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId, email, batchId, role } = req.body;

    if (!batchId || !role || (!userId && !email)) {
      sendError(res, 'batchId, role (TEACHER|STUDENT), and userId or email are required', 400);
      return;
    }

    if (role !== 'TEACHER' && role !== 'STUDENT') {
      sendError(res, 'role must be TEACHER or STUDENT', 400);
      return;
    }

    await assertBatchOrgOwner(req.user!.userId, batchId);

    let targetUser = null;
    if (userId) {
      assertValidObjectId(userId, 'user ID');
      targetUser = await User.findOne({ _id: userId, isActive: true });
    } else if (email) {
      targetUser = await User.findOne({ email: String(email).toLowerCase().trim(), isActive: true });
    }

    if (!targetUser) {
      sendError(res, 'User not found', 404);
      return;
    }

    const existingActive = await Enrollment.findOne({
      userId: targetUser._id,
      batchId,
      status: 'ACTIVE',
    });
    if (existingActive) {
      sendError(res, 'User is already actively enrolled in this batch', 409);
      return;
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { userId: targetUser._id, batchId },
      { role, status: 'ACTIVE', joinedAt: new Date() },
      { upsert: true, new: true, runValidators: true }
    );

    // Resolve any pending request for this user + batch
    await EnrollmentRequest.updateMany(
      { userId: targetUser._id, batchId, status: 'PENDING' },
      {
        status: 'APPROVED',
        reviewedBy: new mongoose.Types.ObjectId(req.user!.userId),
        reviewedAt: new Date(),
      }
    );

    sendSuccess(res, enrollment, 'User directly enrolled in batch', 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── DELETE /api/enroll/:enrollmentId ───────────────────────────────────────
export const removeEnrollment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enrollmentId = req.params.enrollmentId as string;
    assertValidObjectId(enrollmentId, 'enrollment ID');

    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      sendError(res, 'Enrollment not found', 404);
      return;
    }

    await assertBatchOrgOwner(req.user!.userId, enrollment.batchId.toString());

    enrollment.status = 'REMOVED';
    await enrollment.save();

    sendSuccess(res, null, 'Member removed from batch');
  } catch (err) {
    handleControllerError(res, err);
  }
};
