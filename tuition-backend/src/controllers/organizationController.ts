import { Response } from 'express';
import Organization from '../models/Organization';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import EnrollmentRequest from '../models/EnrollmentRequest';
import Fee from '../models/Fee';
import Leave from '../models/Leave';
import { OrgRequest } from '../middleware/orgGuard';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  handleControllerError,
} from '../utils/authHelpers';
import { calculateMonthlyProfit } from '../services/profitCalcService';

// ─── POST /api/orgs ─────────────────────────────────────────────────────────
export const createOrganization = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const ownerId = req.user!.userId;

    if (!name || !String(name).trim()) {
      sendError(res, 'Organization name is required', 400);
      return;
    }

    const org = await Organization.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : undefined,
      ownerId,
    });

    sendSuccess(res, org, 'Organization created successfully', 201);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/mine ─────────────────────────────────────────────────────
export const getMyOrganizations = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user!.userId;
    const orgs = await Organization.find({ ownerId, isActive: true }).sort({ createdAt: -1 });

    const enriched = await Promise.all(
      orgs.map(async (org) => {
        const batchIds = await Batch.distinct('_id', { organizationId: org._id });
        const pendingRequestsCount = await EnrollmentRequest.countDocuments({
          batchId: { $in: batchIds },
          status: 'PENDING',
        });
        return {
          ...org.toObject(),
          batchCount: batchIds.length,
          pendingRequestsCount,
        };
      })
    );

    sendSuccess(res, enriched);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/:orgId ───────────────────────────────────────────────────
export const getOrganizationById = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const org = req.organization!;
    const isOwner = org.ownerId.toString() === req.user!.userId;

    sendSuccess(res, {
      organization: org,
      isOwner,
    });
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/orgs/:orgId ───────────────────────────────────────────────────
export const updateOrganization = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.params.orgId as string;
    const { name, description } = req.body;

    const updates: Record<string, unknown> = {};
    if (name !== undefined) {
      if (!String(name).trim()) {
        sendError(res, 'Organization name cannot be empty', 400);
        return;
      }
      updates.name = String(name).trim();
    }
    if (description !== undefined) {
      updates.description = String(description).trim();
    }

    const updated = await Organization.findByIdAndUpdate(orgId, updates, {
      new: true,
      runValidators: true,
    });

    sendSuccess(res, updated, 'Organization updated');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── DELETE /api/orgs/:orgId ────────────────────────────────────────────────
export const deactivateOrganization = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.params.orgId as string;
    await Organization.findByIdAndUpdate(orgId, { isActive: false });
    sendSuccess(res, null, 'Organization deactivated');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/:orgId/members ───────────────────────────────────────────
export const getOrganizationMembers = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.params.orgId as string;
    const { role, batchId } = req.query;

    let batchIds = await getOrgBatchIds(orgId);

    if (batchId) {
      assertValidObjectId(batchId as string, 'batch ID');
      const requestedId = batchId as string;
      const belongsToOrg = batchIds.some((id) => id.toString() === requestedId);
      if (!belongsToOrg) {
        sendError(res, 'Batch does not belong to this organization', 404);
        return;
      }
      batchIds = batchIds.filter((id) => id.toString() === requestedId);
    }

    const filter: Record<string, unknown> = {
      batchId: { $in: batchIds },
      status: 'ACTIVE',
    };
    if (role === 'TEACHER' || role === 'STUDENT') {
      filter.role = role;
    }

    const enrollments = await Enrollment.find(filter)
      .populate('userId', 'name email avatar designation hourlyRate studentDetails isActive')
      .populate('batchId', 'name subject standard')
      .sort({ joinedAt: -1 });

    sendSuccess(res, enrollments);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/orgs/:orgId/dashboard ─────────────────────────────────────────
export const getOrganizationDashboard = async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.params.orgId as string;
    const org = await assertOrgOwner(req.user!.userId, orgId);

    const batches = await Batch.find({ organizationId: org._id });
    const batchIds = batches.map((b) => b._id);

    const [activeEnrollments, pendingRequestsCount, pendingFees] = await Promise.all([
      Enrollment.find({ batchId: { $in: batchIds }, status: 'ACTIVE' }).select('userId role'),
      EnrollmentRequest.countDocuments({ batchId: { $in: batchIds }, status: 'PENDING' }),
      Fee.aggregate([
        { $match: { batchId: { $in: batchIds }, status: 'PENDING' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
    ]);

    const teacherIds = new Set<string>();
    const studentIds = new Set<string>();
    for (const e of activeEnrollments) {
      if (e.role === 'TEACHER') teacherIds.add(e.userId.toString());
      if (e.role === 'STUDENT') studentIds.add(e.userId.toString());
    }

    const teacherObjectIds = Array.from(teacherIds);
    const pendingLeavesCount = await Leave.countDocuments({
      teacherId: { $in: teacherObjectIds },
      status: 'PENDING',
    });

    const now = new Date();
    const monthlyProfit = await calculateMonthlyProfit(
      now.getFullYear(),
      now.getMonth() + 1,
      orgId,
      batchIds
    );

    sendSuccess(res, {
      organization: org,
      stats: {
        totalBatches: batches.length,
        totalTeachers: teacherIds.size,
        totalStudents: studentIds.size,
        pendingRequestsCount,
        pendingLeavesCount,
        pendingFeesTotal: pendingFees[0]?.total || 0,
        pendingFeesCount: pendingFees[0]?.count || 0,
      },
      monthlyProfit,
    });
  } catch (err) {
    handleControllerError(res, err);
  }
};
