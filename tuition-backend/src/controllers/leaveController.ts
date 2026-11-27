import { Response } from 'express';
import mongoose from 'mongoose';
import Leave from '../models/Leave';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/leave/apply ──────────────────────────────────────────────────
export const applyLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date, reason } = req.body;
    const teacherId = req.user!.userId;

    if (!date || !reason) {
      sendError(res, 'date and reason are required', 400);
      return;
    }

    const isTeacherAnywhere = await Enrollment.exists({
      userId: teacherId,
      role: 'TEACHER',
      status: 'ACTIVE',
    });
    if (!isTeacherAnywhere) {
      sendError(res, 'Only active teachers can apply for leave', 403);
      return;
    }

    const leave = await Leave.create({
      teacherId,
      date: new Date(date),
      reason: String(reason).trim(),
    });
    sendSuccess(res, leave, 'Leave application submitted', 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/leave/:id/approve ─────────────────────────────────────────────
export const approveLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body; // 'APPROVED' | 'REJECTED'
    const approverId = req.user!.userId;

    assertValidObjectId(id, 'leave ID');

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      sendError(res, "status must be 'APPROVED' or 'REJECTED'", 400);
      return;
    }

    const existingLeave = await Leave.findById(id);
    if (!existingLeave) {
      sendError(res, 'Leave request not found', 404);
      return;
    }

    // Verify approver owns an organization where this teacher is actively enrolled
    const ownedOrgIds = await getOwnedOrgIds(approverId);
    const ownedBatchIds = await Batch.distinct('_id', {
      organizationId: { $in: ownedOrgIds },
    });

    const isTeacherInOwnedOrg = await Enrollment.exists({
      userId: existingLeave.teacherId,
      batchId: { $in: ownedBatchIds },
      role: 'TEACHER',
      status: 'ACTIVE',
    });

    if (!isTeacherInOwnedOrg) {
      sendError(res, 'Access denied. Teacher is not enrolled in your organization.', 403);
      return;
    }

    existingLeave.status = status;
    existingLeave.approvedBy = new mongoose.Types.ObjectId(approverId);
    await existingLeave.save();

    const populated = await Leave.findById(existingLeave._id).populate(
      'teacherId',
      'name email avatar'
    );

    sendSuccess(res, populated, `Leave ${status.toLowerCase()}`);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/leave/my ──────────────────────────────────────────────────────
export const getMyLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.userId;
    const leaves = await Leave.find({ teacherId }).sort({ date: -1 });
    sendSuccess(res, leaves);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/leave ─────────────────────────────────────────────────────────
export const getAllLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.query.orgId as string | undefined;
    let batchIds: mongoose.Types.ObjectId[] = [];

    if (orgId) {
      await assertOrgOwner(req.user!.userId, orgId);
      batchIds = await getOrgBatchIds(orgId);
    } else {
      const ownedOrgIds = await getOwnedOrgIds(req.user!.userId);
      if (ownedOrgIds.length === 0) {
        sendError(res, 'Access denied. You do not own any organization.', 403);
        return;
      }
      batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
    }

    const teacherIds = await Enrollment.distinct('userId', {
      batchId: { $in: batchIds },
      role: 'TEACHER',
      status: 'ACTIVE',
    });

    const leaves = await Leave.find({ teacherId: { $in: teacherIds } })
      .populate('teacherId', 'name email avatar')
      .sort({ createdAt: -1 });

    sendSuccess(res, leaves);
  } catch (err) {
    handleControllerError(res, err);
  }
};
