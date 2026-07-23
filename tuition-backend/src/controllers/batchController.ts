import { Request, Response } from 'express';
import Batch from '../models/Batch';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const createBatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, standard, subject, teacherId, totalCourseFee, timetable } = req.body;

    if (!name || !standard || !subject || totalCourseFee === undefined) {
      sendError(res, 'name, standard, subject, totalCourseFee are required', 400);
      return;
    }

    const batch = await Batch.create({ name, standard, subject, teacherId, totalCourseFee, timetable });
    sendSuccess(res, batch, 'Batch created', 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getBatchById = async (req: Request, res: Response): Promise<void> => {
  try {
    const batch = await Batch.findById(req.params.id).populate('teacherId', '-passwordHash');
    if (!batch) {
      sendError(res, 'Batch not found', 404);
      return;
    }

    // Also get students in this batch
    const students = await User.find({
      'studentDetails.batchId': batch._id,
      isActive: true,
    }).select('-passwordHash');

    sendSuccess(res, { batch, students });
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getAllBatches = async (_req: Request, res: Response): Promise<void> => {
  try {
    const batches = await Batch.find().populate('teacherId', 'name email designation');
    sendSuccess(res, batches);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const updateTimetable = async (req: Request, res: Response): Promise<void> => {
  try {
    const { timetable } = req.body;
    if (!Array.isArray(timetable)) {
      sendError(res, 'timetable must be an array', 400);
      return;
    }

    const batch = await Batch.findByIdAndUpdate(
      req.params.id,
      { timetable },
      { new: true, runValidators: true }
    );
    if (!batch) {
      sendError(res, 'Batch not found', 404);
      return;
    }
    sendSuccess(res, batch, 'Timetable updated');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const updateBatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!batch) {
      sendError(res, 'Batch not found', 404);
      return;
    }
    sendSuccess(res, batch, 'Batch updated');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
