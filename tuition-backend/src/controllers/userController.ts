import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, designation, hourlyRate, studentDetails } = req.body;

    if (!name || !email || !password || !role) {
      sendError(res, 'name, email, password, role are required', 400);
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      sendError(res, 'Email already registered', 409);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      designation,
      hourlyRate,
      studentDetails,
    });

    sendSuccess(res, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      designation: user.designation,
    }, 'User registered', 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Never allow password update via this route
    delete updates.passwordHash;

    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, 12);
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select('-passwordHash');
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    sendSuccess(res, user, 'User updated');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, null, 'User deactivated');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.query;
    const filter: Record<string, unknown> = { isActive: true };
    if (role) filter.role = role;

    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
    sendSuccess(res, users);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, user);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
