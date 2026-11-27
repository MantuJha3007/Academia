import { Response } from 'express';
import mongoose from 'mongoose';
import LectureLog from '../models/LectureLog';
import Attendance from '../models/Attendance';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { getMonthBounds } from '../utils/dateUtils';
import {
  assertBatchRole,
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/lectures/start ───────────────────────────────────────────────
export const startLecture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, topicTaught } = req.body;
    const teacherId = req.user!.userId;

    if (!batchId || !topicTaught) {
      sendError(res, 'batchId and topicTaught are required', 400);
      return;
    }

    await assertBatchRole(teacherId, batchId, 'TEACHER');

    // Check if there's already an open lecture for this teacher+batch
    const openLecture = await LectureLog.findOne({
      teacherId,
      batchId,
      endTime: { $exists: false },
    });
    if (openLecture) {
      sendError(res, 'A lecture is already in progress. End it before starting a new one.', 409);
      return;
    }

    const lecture = await LectureLog.create({
      teacherId,
      batchId,
      topicTaught: String(topicTaught).trim(),
      startTime: new Date(),
    });

    sendSuccess(res, lecture, 'Lecture started', 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/lectures/:id/end ──────────────────────────────────────────────
export const endLecture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    assertValidObjectId(id, 'lecture ID');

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
    handleControllerError(res, err);
  }
};

// ─── POST /api/attendance/mark ──────────────────────────────────────────────
export const markAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, lectureLogId, attendanceList } = req.body;
    // attendanceList: Array<{ studentId, status: 'PRESENT'|'ABSENT', paperGiven?: boolean }>

    if (!batchId || !Array.isArray(attendanceList)) {
      sendError(res, 'batchId and attendanceList[] are required', 400);
      return;
    }

    await assertBatchRole(req.user!.userId, batchId, 'TEACHER');

    if (attendanceList.length === 0) {
      sendError(res, 'attendanceList cannot be empty', 400);
      return;
    }

    // Verify all studentIds are actively enrolled as STUDENT in this batch
    const enrolledStudents = await Enrollment.find({
      batchId,
      role: 'STUDENT',
      status: 'ACTIVE',
    }).select('userId');
    const enrolledSet = new Set(enrolledStudents.map((e) => e.userId.toString()));

    for (const item of attendanceList) {
      if (!enrolledSet.has(String(item.studentId))) {
        sendError(
          res,
          `Student ${item.studentId} is not actively enrolled in this batch`,
          400
        );
        return;
      }
    }

    const date = new Date();

    const docs = attendanceList.map(
      (item: { studentId: string; status: string; paperGiven?: boolean }) => ({
        batchId,
        studentId: item.studentId,
        lectureLogId,
        date,
        status: item.status,
        paperGiven: item.paperGiven ?? false,
      })
    );

    const created = await Attendance.insertMany(docs);
    sendSuccess(res, created, `${created.length} attendance records saved`, 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/attendance/report/:studentId ──────────────────────────────────
export const getAttendanceReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentId = req.params.studentId as string;
    assertValidObjectId(studentId, 'student ID');

    const year = parseInt(req.query.year as string) || new Date().getFullYear();
    const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
    const batchId = req.query.batchId as string | undefined;
    const orgId = req.query.orgId as string | undefined;

    const { start, end } = getMonthBounds(year, month);
    const requesterId = req.user!.userId;

    const filter: Record<string, unknown> = {
      studentId,
      date: { $gte: start, $lte: end },
    };

    if (requesterId === studentId) {
      // Student viewing own attendance report
      if (batchId) {
        assertValidObjectId(batchId, 'batch ID');
        filter.batchId = batchId;
      } else if (orgId) {
        const orgBatchIds = await getOrgBatchIds(orgId);
        filter.batchId = { $in: orgBatchIds };
      }
    } else {
      // Owner or Teacher viewing student's attendance — scope strictly to shared/owned batches
      let accessibleBatchIds: mongoose.Types.ObjectId[] = [];

      if (orgId) {
        await assertOrgOwner(requesterId, orgId);
        accessibleBatchIds = await getOrgBatchIds(orgId);
      } else {
        const [ownedOrgIds, teacherEnrollments] = await Promise.all([
          getOwnedOrgIds(requesterId),
          Enrollment.find({
            userId: requesterId,
            role: 'TEACHER',
            status: 'ACTIVE',
          }).select('batchId'),
        ]);

        const ownedBatchIds = await Batch.distinct('_id', {
          organizationId: { $in: ownedOrgIds },
        });
        const teacherBatchIds = teacherEnrollments.map((e) => e.batchId);

        const uniqueIds = new Map<string, mongoose.Types.ObjectId>();
        for (const id of [...ownedBatchIds, ...teacherBatchIds]) {
          uniqueIds.set(id.toString(), id);
        }
        accessibleBatchIds = Array.from(uniqueIds.values());
      }

      if (batchId) {
        assertValidObjectId(batchId, 'batch ID');
        const allowed = accessibleBatchIds.some((id) => id.toString() === batchId);
        if (!allowed) {
          sendError(res, 'Access denied to this batch', 403);
          return;
        }
        accessibleBatchIds = accessibleBatchIds.filter((id) => id.toString() === batchId);
      }

      if (accessibleBatchIds.length === 0) {
        sendError(res, 'Access denied', 403);
        return;
      }

      const studentEnrolledInAccessible = await Enrollment.exists({
        userId: studentId,
        batchId: { $in: accessibleBatchIds },
      });
      const studentHasRecords = await Attendance.exists({
        studentId,
        batchId: { $in: accessibleBatchIds },
      });

      if (!studentEnrolledInAccessible && !studentHasRecords) {
        sendError(res, 'Access denied. Student is not in your batches or organization.', 403);
        return;
      }

      filter.batchId = { $in: accessibleBatchIds };
    }

    const records = await Attendance.find(filter).populate('batchId', 'name subject');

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
    handleControllerError(res, err);
  }
};
