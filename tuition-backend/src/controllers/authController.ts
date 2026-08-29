import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { env } from '../config/env';
import { sendSuccess, sendError } from '../utils/apiResponse';

// ─── Login ─────────────────────────────────────────────────────────────────
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'Email and password are required', 400);
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    if (!user) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role, email: user.email },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
      },
    }, 'Login successful');
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};

// ─── Public Self-Registration ───────────────────────────────────────────────
// POST /api/auth/register
// Open to everyone — no auth token required.
// OWNER, TEACHER, STUDENT can all self-register.
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, designation, hourlyRate, batchId } = req.body;

    if (!name || !email || !password || !role) {
      sendError(res, 'name, email, password, and role are required', 400);
      return;
    }

    const allowedRoles = ['OWNER', 'TEACHER', 'STUDENT'];
    if (!allowedRoles.includes(role)) {
      sendError(res, 'role must be OWNER, TEACHER, or STUDENT', 400);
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
      email: email.toLowerCase(),
      passwordHash,
      role,
      designation: designation || undefined,
      hourlyRate: role === 'TEACHER' && hourlyRate ? Number(hourlyRate) : undefined,
      studentDetails: role === 'STUDENT' && batchId ? { batchId } : undefined,
    });

    // Issue JWT immediately so client can auto-login after registration
    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role, email: user.email },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
      },
    }, 'Registration successful', 201);
  } catch (err) {
    sendError(res, 'Server error', 500);
  }
};
