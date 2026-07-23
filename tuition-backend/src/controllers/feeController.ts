import { Request, Response } from 'express';
import Fee from '../models/Fee';
import User from '../models/User';
import Batch from '../models/Batch';
import { splitFee } from '../services/feeSplitService';
import { calculateMonthlyProfit } from '../services/profitCalcService';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/authMiddleware';

export const generateFees = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, batchId, paymentType, startDate, durationMonths } = req.body;

    if (!studentId || !batchId || !paymentType || !startDate) {
      sendError(res, 'studentId, batchId, paymentType, startDate are required', 400);
      return;
    }

    const batch = await Batch.findById(batchId);
    if (!batch) {
      sendError(res, 'Batch not found', 404);
      return;
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'STUDENT') {
      sendError(res, 'Student not found', 404);
      return;
    }

    // Check for existing fees (prevent duplicate generation)
    const existingCount = await Fee.countDocuments({ studentId, batchId });
    if (existingCount > 0) {
      sendError(res, 'Fees already generated for this student in this batch', 409);
      return;
    }

    const dues = splitFee(batch.totalCourseFee, paymentType, new Date(startDate), durationMonths || 12);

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
    sendError(res, 'Server error', 500);
  }
};

export const markFeePaid = async (req: Request, res: Response): Promise<void> => {
  try {
    const { dueId } = req.params;
    const { paymentMode } = req.body;

    if (!paymentMode) {
      sendError(res, 'paymentMode is required (CASH | UPI | BANK_TRANSFER)', 400);
      return;
    }

    const fee = await Fee.findByIdAndUpdate(
      dueId,
      { status: 'PAID', paymentMode, paidOn: new Date() },
      { new: true }
    );
    if (!fee) {
      sendError(res, 'Fee due not found', 404);
      return;
    }

    sendSuccess(res, fee, 'Fee marked as paid');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getStudentFees = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const fees = await Fee.find({ studentId })
      .populate('batchId', 'name standard subject')
      .sort({ dueDate: 1 });
    sendSuccess(res, fees);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getProfitDashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;

    const report = await calculateMonthlyProfit(year, month);
    sendSuccess(res, report);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
