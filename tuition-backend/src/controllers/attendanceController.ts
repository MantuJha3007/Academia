import { Request, Response } from 'express';
import LectureLog from '../models/LectureLog';
import Attendance from '../models/Attendance';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { getMonthBounds } from '../utils/dateUtils';

export const startLecture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, topicTaught } = req.body;
    const teacherId = req.user!.userId;

    if (!batchId || !topicTaught) {
      sendError(res, 'batchId and topicTaught are required', 400);
      return;
    }

    // Check if there's already an open lecture for this teacher+batch
    const openLecture = await LectureLog.findOne({ teacherId, batchId, endTime: { $exists: false } });
    if (openLecture) {
      sendError(res, 'A lecture is already in progress. End it before starting a new one.', 409);
      return;
    }

    const lecture = await LectureLog.create({
      teacherId,
      batchId,
      topicTaught,
      startTime: new Date(),
    });

    sendSuccess(res, lecture, 'Lecture started', 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const endLecture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const lecture = await LectureLog.findById(id);

    if (!lecture) {
      sendError(res, 'Lecture not found', 404);
      return;
    }

    if (lecture.teacherId.toString() !== req.user!.userId) {
      sendError(res, 'Not authorized to end this lecture', 403);
      return;
    }

    if (lecture.endTime) {
      sendError(res, 'Lecture already ended', 409);
      return;
    }

    const endTime = new Date();
    const durationMinutes = Math.round((endTime.getTime() - lecture.startTime.getTime()) / 60000);

    const updated = await LectureLog.findByIdAndUpdate(
      id,
      { endTime, durationMinutes },
      { new: true }
    );

    sendSuccess(res, updated, 'Lecture ended');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const markAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, lectureLogId, attendanceList } = req.body;
    // attendanceList: Array<{ studentId, status: 'PRESENT'|'ABSENT', paperGiven?: boolean }>

    if (!batchId || !Array.isArray(attendanceList)) {
      sendError(res, 'batchId and attendanceList[] are required', 400);
      return;
    }

    const date = new Date();

    const docs = attendanceList.map((item: { studentId: string; status: string; paperGiven?: boolean }) => ({
      batchId,
      studentId: item.studentId,
      lectureLogId,
      date,
      status: item.status,
      paperGiven: item.paperGiven ?? false,
    }));

    const created = await Attendance.insertMany(docs);
    sendSuccess(res, created, `${created.length} attendance records saved`, 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getAttendanceReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;

    const { start, end } = getMonthBounds(year, month);

    const records = await Attendance.find({
      studentId,
      date: { $gte: start, $lte: end },
    }).populate('batchId', 'name subject');

    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const papersGiven = records.filter((r) => r.paperGiven).length;

    sendSuccess(res, {
      studentId,
      month,
      year,
      present,
      absent,
      total: records.length,
      papersGiven,
      records,
    });
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
