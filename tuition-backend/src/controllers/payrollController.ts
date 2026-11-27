import { Response } from 'express';
import mongoose from 'mongoose';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/authMiddleware';
import { calculatePayroll } from '../services/payrollService';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── GET /api/payroll/:teacherId ────────────────────────────────────────────
export const getTeacherPayroll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = req.params.teacherId as string;
    assertValidObjectId(teacherId, 'teacher ID');

    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
    const orgId = req.query.orgId as string | undefined;

    const requesterId = req.user!.userId;
    let batchIds: mongoose.Types.ObjectId[] = [];

    if (orgId) {
      if (requesterId === teacherId) {
        // Teacher checking their own payroll in a specific org
        batchIds = await getOrgBatchIds(orgId);
        const enrolled = await Enrollment.exists({
          userId: teacherId,
          batchId: { $in: batchIds },
          role: 'TEACHER',
          status: 'ACTIVE',
        });
        if (!enrolled) {
          // Maybe the requester is also the org owner
          await assertOrgOwner(requesterId, orgId);
        }
      } else {
        await assertOrgOwner(requesterId, orgId);
        batchIds = await getOrgBatchIds(orgId);
      }
    } else if (requesterId === teacherId) {
      // Teacher checking their own payroll across all batches they teach
      const enrollments = await Enrollment.find({
        userId: teacherId,
        role: 'TEACHER',
        status: 'ACTIVE',
      }).select('batchId');
      batchIds = enrollments.map((e) => e.batchId);
    } else {
      // Owner checking a teacher across their owned organizations
      const ownedOrgIds = await getOwnedOrgIds(requesterId);
      if (ownedOrgIds.length === 0) {
        sendError(res, 'Access denied', 403);
        return;
      }
      batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
    }

    if (requesterId !== teacherId) {
      const enrolled = await Enrollment.exists({
        userId: teacherId,
        batchId: { $in: batchIds },
        role: 'TEACHER',
      });
      if (!enrolled) {
        sendError(res, 'Teacher is not enrolled in your organization', 404);
        return;
      }
    }

    const payroll = await calculatePayroll(teacherId, year, month, batchIds);
    if (!payroll) {
      sendError(res, 'Teacher not found', 404);
      return;
    }

    sendSuccess(res, payroll);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/payroll ───────────────────────────────────────────────────────
export const getAllTeachersPayroll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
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

    const payrolls = await Promise.all(
      teacherIds.map((tId) => calculatePayroll(tId.toString(), year, month, batchIds))
    );

    sendSuccess(res, payrolls.filter(Boolean));
  } catch (err) {
    handleControllerError(res, err);
  }
};
