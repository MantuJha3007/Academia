import { Response } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User, { IUser } from '../models/User';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import Session from '../models/Session';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';
import {
  assertOrgOwner,
  assertValidObjectId,
  getOrgBatchIds,
  getOwnedOrgIds,
  handleControllerError,
} from '../utils/authHelpers';

// ─── GET /api/users?orgId=...&role=TEACHER|STUDENT ──────────────────────────
// Lists users enrolled in batches of organizations owned by the requester.
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.query.orgId as string | undefined;
    const role = req.query.role as string | undefined;

    let batchIds: mongoose.Types.ObjectId[] = [];
    if (orgId) {
      await assertOrgOwner(req.user!.userId, orgId);
      batchIds = await getOrgBatchIds(orgId);
    } else {
      const ownedOrgIds = await getOwnedOrgIds(req.user!.userId);
      if (ownedOrgIds.length === 0) {
        sendError(res, 'Access denied. You do not own any organization.', 403);
        return;
      }
      batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
    }

    const filter: Record<string, unknown> = {
      batchId: { $in: batchIds },
      status: 'ACTIVE',
    };
    if (role === 'TEACHER' || role === 'STUDENT') {
      filter.role = role;
    }

    const enrollments = await Enrollment.find(filter)
      .populate('userId', '-passwordHash')
      .populate('batchId', 'name subject standard')
      .sort({ joinedAt: -1 });

    // Group enrollments by unique user
    const userMap = new Map<
      string,
      { user: Record<string, unknown>; enrollments: Array<Record<string, unknown>> }
    >();

    for (const enrollment of enrollments) {
      const userDoc = enrollment.userId as unknown as IUser | null;
      if (!userDoc || !userDoc.isActive) continue;

      const uId = userDoc._id.toString();
      if (!userMap.has(uId)) {
        userMap.set(uId, {
          user: userDoc.toObject() as unknown as Record<string, unknown>,
          enrollments: [],
        });
      }

      userMap.get(uId)!.enrollments.push({
        enrollmentId: enrollment._id,
        batch: enrollment.batchId,
        role: enrollment.role,
        joinedAt: enrollment.joinedAt,
      });
    }

    const result = Array.from(userMap.values()).map((entry) => ({
      ...entry.user,
      enrollments: entry.enrollments,
    }));

    sendSuccess(res, result);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── GET /api/users/:id ─────────────────────────────────────────────────────
export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    assertValidObjectId(id, 'user ID');

    const requesterId = req.user!.userId;
    if (requesterId !== id) {
      const ownedOrgIds = await getOwnedOrgIds(requesterId);
      const batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
      const isMember = await Enrollment.exists({
        userId: id,
        batchId: { $in: batchIds },
        status: 'ACTIVE',
      });
      if (!isMember) {
        sendError(res, 'Access denied', 403);
        return;
      }
    }

    const user = await User.findById(id).select('-passwordHash');
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, user);
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── PUT /api/users/:id ─────────────────────────────────────────────────────
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    assertValidObjectId(id, 'user ID');

    const requesterId = req.user!.userId;
    const isSelf = requesterId === id;

    if (!isSelf) {
      const ownedOrgIds = await getOwnedOrgIds(requesterId);
      const batchIds = await Batch.distinct('_id', { organizationId: { $in: ownedOrgIds } });
      const isMember = await Enrollment.exists({
        userId: id,
        batchId: { $in: batchIds },
        status: 'ACTIVE',
      });
      if (!isMember) {
        sendError(res, 'Access denied', 403);
        return;
      }
    }

    const { name, designation, hourlyRate, studentDetails, password } = req.body;
    const updates: Record<string, unknown> = {};

    if (designation !== undefined) updates.designation = designation;
    if (studentDetails !== undefined) {
      updates.studentDetails = {
        ...(studentDetails.feePaymentType && { feePaymentType: studentDetails.feePaymentType }),
        ...(studentDetails.parentContact !== undefined && {
          parentContact: studentDetails.parentContact,
        }),
      };
    }

    // Only the user themselves can change their name or password
    if (isSelf) {
      if (name !== undefined && String(name).trim()) {
        updates.name = String(name).trim();
      }
      if (password !== undefined) {
        if (String(password).length < 6) {
          sendError(res, 'Password must be at least 6 characters long', 400);
          return;
        }
        updates.passwordHash = await bcrypt.hash(String(password), 12);
      }
    }

    // Org owner can update hourlyRate for their enrolled teachers
    if (hourlyRate !== undefined) {
      updates.hourlyRate = Number(hourlyRate);
    }

    const user = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    sendSuccess(res, user, 'User updated');
  } catch (err) {
    handleControllerError(res, err);
  }
};

// ─── DELETE /api/users/:id ──────────────────────────────────────────────────
// Self: deactivates account and revokes sessions.
// Org Owner: removes user's enrollments from owner's organization(s) without destroying their global account.
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const orgId = req.query.orgId as string | undefined;
    assertValidObjectId(id, 'user ID');

    const requesterId = req.user!.userId;

    if (requesterId === id) {
      const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
      if (!user) {
        sendError(res, 'User not found', 404);
        return;
      }
      await Session.updateMany({ userId: id, revoked: false }, { revoked: true });
      sendSuccess(res, null, 'Account deactivated');
      return;
    }

    let batchIds: mongoose.Types.ObjectId[] = [];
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

    const result = await Enrollment.updateMany(
      { userId: id, batchId: { $in: batchIds }, status: 'ACTIVE' },
      { status: 'REMOVED' }
    );

    if (result.modifiedCount === 0) {
      sendError(res, 'User is not actively enrolled in your organization', 404);
      return;
    }

    sendSuccess(res, null, 'User removed from your organization batches');
  } catch (err) {
    handleControllerError(res, err);
  }
};
