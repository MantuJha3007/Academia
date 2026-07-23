import { Request, Response } from 'express';
import Leave from '../models/Leave';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const applyLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date, reason } = req.body;
    const teacherId = req.user!.userId;

    if (!date || !reason) {
      sendError(res, 'date and reason are required', 400);
      return;
    }

    const leave = await Leave.create({ teacherId, date: new Date(date), reason });
    sendSuccess(res, leave, 'Leave application submitted', 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const approveLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'APPROVED' | 'REJECTED'
    const approvedBy = req.user!.userId;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      sendError(res, "status must be 'APPROVED' or 'REJECTED'", 400);
      return;
    }

    const leave = await Leave.findByIdAndUpdate(
      id,
      { status, approvedBy },
      { new: true }
    ).populate('teacherId', 'name email');

    if (!leave) {
      sendError(res, 'Leave request not found', 404);
      return;
    }

    sendSuccess(res, leave, `Leave ${status.toLowerCase()}`);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getMyLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.userId;
    const leaves = await Leave.find({ teacherId }).sort({ date: -1 });
    sendSuccess(res, leaves);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getAllLeaves = async (_req: Request, res: Response): Promise<void> => {
  try {
    const leaves = await Leave.find()
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 });
    sendSuccess(res, leaves);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
