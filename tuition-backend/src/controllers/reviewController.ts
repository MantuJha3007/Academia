import { Request, Response } from 'express';
import Review from '../models/Review';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { getWeekLabel } from '../utils/dateUtils';

export const submitReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { teacherId, rating, comment, period } = req.body;
    const studentId = req.user!.userId;

    if (!teacherId || !rating) {
      sendError(res, 'teacherId and rating are required', 400);
      return;
    }

    if (rating < 1 || rating > 5) {
      sendError(res, 'Rating must be between 1 and 5', 400);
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
    sendError(res, 'Server error', 500);
  }
};

export const getTeacherReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;

    const reviews = await Review.find({ teacherId })
      .populate('studentId', 'name')
      .sort({ createdAt: -1 });

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = reviews.length > 0 ? +(totalRating / reviews.length).toFixed(2) : 0;

    sendSuccess(res, { teacherId, avgRating, totalReviews: reviews.length, reviews });
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
