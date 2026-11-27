import { Response } from 'express';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import Organization from '../models/Organization';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { generateInviteCode } from '../utils/inviteCode';
import {
  assertBatchAccess,
  assertBatchOrgOwner,
  assertOrgOwner,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── POST /api/orgs/:orgId/batches (or POST /api/batches/create) ────────────
export const createBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = (req.params.orgId as string) || (req.body.organizationId as string);
    const { name, standard, subject, totalCourseFee, timetable } = req.body;

    if (!orgId) {
      sendError(res, 'organizationId is required', 400);
      return;
    }

    await assertOrgOwner(req.user!.userId, orgId);

    if (!name || !standard || !subject || totalCourseFee === undefined) {
      sendError(res, 'name, standard, subject, totalCourseFee are required', 400);
      return;
    }

    const inviteCode = await generateInviteCode(String(subject));

    const batch = await Batch.create({
      organizationId: orgId,
      name: String(name).trim(),
      standard: String(standard).trim(),
      subject: String(subject).trim(),
      totalCourseFee: Number(totalCourseFee),
      timetable: Array.isArray(timetable) ? timetable : [],
      inviteCode,
      inviteCodeActive: true,
    });

    sendSuccess(res, batch, 'Batch created', 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/:orgId/batches ───────────────────────────────────────────
export const getOrgBatches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.params.orgId as string;
    await assertOrgOwner(req.user!.userId, orgId);

    const batches = await Batch.find({ organizationId: orgId }).sort({ createdAt: -1 });

    const enriched = await Promise.all(
      batches.map(async (batch) => {
        const [teacherCount, studentCount] = await Promise.all([
          Enrollment.countDocuments({ batchId: batch._id, role: 'TEACHER', status: 'ACTIVE' }),
          Enrollment.countDocuments({ batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' }),
        ]);
        return {
          ...batch.toObject(),
          teacherCount,
          studentCount,
        };
      })
    );

    sendSuccess(res, enriched);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/batches ───────────────────────────────────────────────────────
// Returns all batches the logged-in user owns or is actively enrolled in.
export const getAllBatches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const ownedOrgIds = await getOwnedOrgIds(userId);

    const [ownedBatches, enrollments] = await Promise.all([
      Batch.find({ organizationId: { $in: ownedOrgIds } })
        .populate('organizationId', 'name')
        .sort({ createdAt: -1 }),
      Enrollment.find({ userId, status: 'ACTIVE' })
        .populate({
          path: 'batchId',
          populate: { path: 'organizationId', select: 'name' },
        })
        .sort({ joinedAt: -1 }),
    ]);

    const batchMap = new Map<string, Record<string, unknown>>();

    for (const batch of ownedBatches) {
      batchMap.set(batch._id.toString(), {
        ...batch.toObject(),
        myRole: 'OWNER',
      });
    }

    for (const enrollment of enrollments) {
      const batch = enrollment.batchId as unknown as InstanceType<typeof Batch> | null;
      if (!batch) continue;
      const id = batch._id.toString();
      if (!batchMap.has(id)) {
        const batchObj = batch.toObject();
        // Hide admin inviteCode for non-owners
        delete (batchObj as { inviteCode?: string }).inviteCode;
        batchMap.set(id, {
          ...batchObj,
          myRole: enrollment.role,
        });
      }
    }

    sendSuccess(res, Array.from(batchMap.values()));
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/batches/:id ───────────────────────────────────────────────────
export const getBatchById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batchId = req.params.id as string;
    const { batch, accessType } = await assertBatchAccess(req.user!.userId, batchId);

    const populatedBatch = await Batch.findById(batch._id).populate('organizationId', 'name ownerId');
    const enrollments = await Enrollment.find({ batchId: batch._id, status: 'ACTIVE' }).populate(
      'userId',
      'name email avatar designation hourlyRate studentDetails'
    );

    const teachers = enrollments
      .filter((e) => e.role === 'TEACHER')
      .map((e) => ({
        enrollmentId: e._id,
        joinedAt: e.joinedAt,
        user: e.userId,
      }));

    const students = enrollments
      .filter((e) => e.role === 'STUDENT')
      .map((e) => ({
        enrollmentId: e._id,
        joinedAt: e.joinedAt,
        user: e.userId,
      }));

    const batchObj = populatedBatch ? populatedBatch.toObject() : batch.toObject();
    if (accessType !== 'OWNER') {
      delete (batchObj as { inviteCode?: string }).inviteCode;
    }

    sendSuccess(res, {
      batch: batchObj,
      teachers,
      students,
      myRole: accessType,
    });
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/batches/:id ───────────────────────────────────────────────────
export const updateBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batchId = req.params.id as string;
    await assertBatchOrgOwner(req.user!.userId, batchId);

    const { name, standard, subject, totalCourseFee, timetable } = req.body;
    const updates: Record<string, unknown> = {};

    if (name !== undefined) updates.name = String(name).trim();
    if (standard !== undefined) updates.standard = String(standard).trim();
    if (subject !== undefined) updates.subject = String(subject).trim();
    if (totalCourseFee !== undefined) updates.totalCourseFee = Number(totalCourseFee);
    if (timetable !== undefined) {
      if (!Array.isArray(timetable)) {
        sendError(res, 'timetable must be an array', 400);
        return;
      }
      updates.timetable = timetable;
    }

    const batch = await Batch.findByIdAndUpdate(batchId, updates, {
      new: true,
      runValidators: true,
    });

    sendSuccess(res, batch, 'Batch updated');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/batches/:id/timetable ─────────────────────────────────────────
export const updateTimetable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batchId = req.params.id as string;
    await assertBatchOrgOwner(req.user!.userId, batchId);

    const { timetable } = req.body;
    if (!Array.isArray(timetable)) {
      sendError(res, 'timetable must be an array', 400);
      return;
    }

    const batch = await Batch.findByIdAndUpdate(
      batchId,
      { timetable },
      { new: true, runValidators: true }
    );

    sendSuccess(res, batch, 'Timetable updated');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── POST /api/batches/:id/regenerate-code ──────────────────────────────────
export const regenerateInviteCode = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batchId = req.params.id as string;
    const { batch } = await assertBatchOrgOwner(req.user!.userId, batchId);

    batch.inviteCode = await generateInviteCode(batch.subject);
    batch.inviteCodeActive = true;
    await batch.save();

    sendSuccess(
      res,
      { inviteCode: batch.inviteCode, inviteCodeActive: batch.inviteCodeActive },
      'Invite code regenerated'
    );
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PATCH /api/batches/:id/toggle-code ─────────────────────────────────────
export const toggleInviteCode = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batchId = req.params.id as string;
    const { batch } = await assertBatchOrgOwner(req.user!.userId, batchId);

    batch.inviteCodeActive =
      typeof req.body.active === 'boolean' ? req.body.active : !batch.inviteCodeActive;
    await batch.save();

    sendSuccess(
      res,
      { inviteCode: batch.inviteCode, inviteCodeActive: batch.inviteCodeActive },
      `Invite code ${batch.inviteCodeActive ? 'activated' : 'deactivated'}`
    );
  } catch (err) {
    handleControllerError(res, err);
  }
};

// Ensure Organization model stays registered even if imported indirectly
void Organization;
