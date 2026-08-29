import { Request, Response } from 'express';
import User from '../models/User';
import { calculatePayroll } from '../services/payrollService';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getTeacherPayroll = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.params.teacherId as string;
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;

    const payroll = await calculatePayroll(teacherId, year, month);
    if (!payroll) {
      sendError(res, 'Teacher not found', 404);
      return;
    }

    sendSuccess(res, payroll);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getAllTeachersPayroll = async (req: Request, res: Response): Promise<void> => {
  try {
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;

    const teachers = await User.find({ role: 'TEACHER', isActive: true });
    const payrolls = await Promise.all(
      teachers.map((t) => calculatePayroll(t._id.toString(), year, month))
    );

    sendSuccess(res, payrolls.filter(Boolean));
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
