import { Response } from 'express';
import mongoose from 'mongoose';
import Fee from '../models/Fee';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { splitFee } from '../services/feeSplitService';
import { calculateMonthlyProfit } from '../services/profitCalcService';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertBatchOrgOwner,
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/fees/generate ────────────────────────────────────────────────
export const generateFees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, batchId, paymentType, startDate, durationMonths } = req.body;

    if (!studentId || !batchId || !paymentType || !startDate) {
      sendError(res, 'studentId, batchId, paymentType, startDate are required', 400);
      return;
    }

    assertValidObjectId(studentId, 'student ID');
    const { batch } = await assertBatchOrgOwner(req.user!.userId, batchId);

    const enrollment = await Enrollment.findOne({
      userId: studentId,
      batchId,
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    if (!enrollment) {
      sendError(res, 'Student is not actively enrolled in this batch', 404);
      return;
    }

    // Check for existing fees (prevent duplicate generation)
    const existingCount = await Fee.countDocuments({ studentId, batchId });
    if (existingCount > 0) {
      sendError(res, 'Fees already generated for this student in this batch', 409);
      return;
    }

    const dues = splitFee(
      batch.totalCourseFee,
      paymentType,
      new Date(startDate),
      durationMonths || 12
    );

    const feeDocuments = dues.map((due) => ({
      studentId,
      batchId,
      amount: due.amount,
      dueDate: due.dueDate,
      installmentNumber: due.installmentNumber,
      status: 'PENDING',
    }));

    const created = await Fee.insertMany(feeDocuments);
    sendSuccess(res, created, `${created.length} fee dues generated`, 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/fees/pay/:dueId ───────────────────────────────────────────────
export const markFeePaid = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dueId = req.params.dueId as string;
    const { paymentMode } = req.body;

    assertValidObjectId(dueId, 'fee due ID');
    if (!paymentMode) {
      sendError(res, 'paymentMode is required (CASH | UPI | BANK_TRANSFER)', 400);
      return;
    }

    const existingFee = await Fee.findById(dueId);
    if (!existingFee) {
      sendError(res, 'Fee due not found', 404);
      return;
    }

    await assertBatchOrgOwner(req.user!.userId, existingFee.batchId.toString());

    existingFee.status = 'PAID';
    existingFee.paymentMode = paymentMode;
    existingFee.paidOn = new Date();
    await existingFee.save();

    sendSuccess(res, existingFee, 'Fee marked as paid');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/fees/student/:studentId ───────────────────────────────────────
export const getStudentFees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentId = req.params.studentId as string;
    const orgId = req.query.orgId as string | undefined;
    const batchId = req.query.batchId as string | undefined;

    assertValidObjectId(studentId, 'student ID');

    const requesterId = req.user!.userId;
    const filter: Record<string, unknown> = { studentId };

    if (requesterId === studentId) {
      // Student viewing their own fees
      if (batchId) {
        assertValidObjectId(batchId, 'batch ID');
        filter.batchId = batchId;
      } else if (orgId) {
        const orgBatchIds = await getOrgBatchIds(orgId);
        filter.batchId = { $in: orgBatchIds };
      }
    } else {
      // Org owner viewing a student's fees — scope strictly to batches owned by requester
      let allowedBatchIds: mongoose.Types.ObjectId[] = [];
      if (orgId) {
        await assertOrgOwner(requesterId, orgId);
        allowedBatchIds = await getOrgBatchIds(orgId);
      } else {
        const ownedOrgIds = await getOwnedOrgIds(requesterId);
        if (ownedOrgIds.length === 0) {
          sendError(res, 'Access denied', 403);
          return;
        }
        allowedBatchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
      }

      if (batchId) {
        assertValidObjectId(batchId, 'batch ID');
        const ownsBatch = allowedBatchIds.some((id) => id.toString() === batchId);
        if (!ownsBatch) {
          sendError(res, 'Access denied to this batch', 403);
          return;
        }
        allowedBatchIds = allowedBatchIds.filter((id) => id.toString() === batchId);
      }

      const hasLink =
        (await Enrollment.exists({ userId: studentId, batchId: { $in: allowedBatchIds } })) ||
        (await Fee.exists({ studentId, batchId: { $in: allowedBatchIds } }));

      if (!hasLink) {
        sendError(res, 'Access denied. Student is not in your organization.', 403);
        return;
      }

      filter.batchId = { $in: allowedBatchIds };
    }

    const fees = await Fee.find(filter)
      .populate({
        path: 'batchId',
        select: 'name standard subject organizationId',
        populate: { path: 'organizationId', select: 'name' },
      })
      .sort({ dueDate: 1 });

    sendSuccess(res, fees);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/fees/profit ───────────────────────────────────────────────────
export const getProfitDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
    const orgId = req.query.orgId as string | undefined;

    if (orgId) {
      await assertOrgOwner(req.user!.userId, orgId);
      const report = await calculateMonthlyProfit(year, month, orgId);
      sendSuccess(res, report);
      return;
    }

    const ownedOrgIds = await getOwnedOrgIds(req.user!.userId);
    if (ownedOrgIds.length === 0) {
      sendError(res, 'Access denied. You do not own any organization.', 403);
      return;
    }

    const batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
    const report = await calculateMonthlyProfit(year, month, undefined, batchIds);
    sendSuccess(res, report);
  } catch (err) {
    handleControllerError(res, err);
  }
};
