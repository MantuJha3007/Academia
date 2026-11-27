import { Response } from 'express';
import Review from '../models/Review';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { getWeekLabel } from '../utils/dateUtils';
import {
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/reviews/submit ───────────────────────────────────────────────
export const submitReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { teacherId, rating, comment, period, batchId } = req.body;
    const studentId = req.user!.userId;

    if (!teacherId || rating === undefined) {
      sendError(res, 'teacherId and rating are required', 400);
      return;
    }

    assertValidObjectId(teacherId, 'teacher ID');

    if (studentId === teacherId) {
      sendError(res, 'You cannot review yourself', 400);
      return;
    }

    if (rating < 1 || rating > 5) {
      sendError(res, 'Rating must be between 1 and 5', 400);
      return;
    }

    // Verify student and teacher share at least one active batch
    const studentFilter: Record<string, unknown> = {
      userId: studentId,
      role: 'STUDENT',
      status: 'ACTIVE',
    };
    if (batchId) {
      assertValidObjectId(batchId, 'batch ID');
      studentFilter.batchId = batchId;
    }

    const studentEnrollments = await Enrollment.find(studentFilter).select('batchId');
    const studentBatchIds = studentEnrollments.map((e) => e.batchId);

    const sharedBatch = await Enrollment.exists({
      userId: teacherId,
      batchId: { $in: studentBatchIds },
      role: 'TEACHER',
      status: 'ACTIVE',
    });

    if (!sharedBatch) {
      sendError(res, 'You can only review teachers from batches you are enrolled in', 403);
      return;
    }

    const reviewPeriod = period || getWeekLabel();

    // Upsert: one review per student-teacher-period
    const review = await Review.findOneAndUpdate(
      { studentId, teacherId, period: reviewPeriod },
      { rating, comment },
      { upsert: true, new: true, runValidators: true }
    );

    sendSuccess(res, review, 'Review submitted', 201);
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000) {
      sendError(res, 'You already submitted a review for this period', 409);
      return;
    }
    handleControllerError(res, err);
  }
};

// ─── GET /api/reviews/teacher/:teacherId ────────────────────────────────────
export const getTeacherReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = req.params.teacherId as string;
    const orgId = req.query.orgId as string | undefined;
    assertValidObjectId(teacherId, 'teacher ID');

    const requesterId = req.user!.userId;

    if (requesterId !== teacherId) {
      let batchIds;
      if (orgId) {
        await assertOrgOwner(requesterId, orgId);
        batchIds = await getOrgBatchIds(orgId);
      } else {
        const ownedOrgIds = await getOwnedOrgIds(requesterId);
        if (ownedOrgIds.length === 0) {
          sendError(res, 'Access denied', 403);
          return;
        }
        batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
      }

      const isTeacherInOrg = await Enrollment.exists({
        userId: teacherId,
        batchId: { $in: batchIds },
        role: 'TEACHER',
        status: 'ACTIVE',
      });

      if (!isTeacherInOrg) {
        sendError(res, 'Access denied. Teacher is not enrolled in your organization.', 403);
        return;
      }
    }

    const reviews = await Review.find({ teacherId })
      .populate('studentId', 'name avatar')
      .sort({ createdAt: -1 });

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = reviews.length > 0 ? +(totalRating / reviews.length).toFixed(2) : 0;

    sendSuccess(res, { teacherId, avgRating, totalReviews: reviews.length, reviews });
  } catch (err) {
    handleControllerError(res, err);
  }
};
