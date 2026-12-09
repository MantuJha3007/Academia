import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Session from '../models/Session';
import Otp from '../models/Otp';
import Organization from '../models/Organization';
import Enrollment from '../models/Enrollment';
import { env } from '../config/env';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { generateOtp, hashOtp, hashToken, getOtpHtml } from '../utils/otp';
import { sendEmail } from '../services/emailService';
import { getGoogleAuthUrl, getGoogleUser } from '../services/googleAuthService';
import { AuthRequest } from '../middleware/authMiddleware';

const REFRESH_COOKIE_NAME = 'refreshToken';
const PRIMARY_FRONTEND_URL = (env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')[0]
  .trim()
  .replace(/\/+$/, '');

const getClearCookieOptions = () => {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  };
};

const getCookieOptions = () => ({
  ...getClearCookieOptions(),
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

const signRefreshToken = (userId: string): string =>
  jwt.sign({ userId, jti: crypto.randomUUID() }, env.JWT_SECRET, { expiresIn: '7d' });

const signAccessToken = (userId: string, email: string, sessionId: string): string =>
  jwt.sign({ userId, email, sessionId }, env.JWT_SECRET, { expiresIn: '15m' });

// ─── POST /api/auth/register ────────────────────────────────────────────────
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      sendError(res, 'Name, email, and password are required', 400);
      return;
    }

    if (password.length < 6) {
      sendError(res, 'Password must be at least 6 characters long', 400);
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      sendError(res, 'Email already registered', 409);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      verified: false,
      authProvider: 'local',
    });

    const otp = generateOtp();
    const otpHash = hashOtp(otp);

    await Otp.create({
      email: user.email,
      userId: user._id,
      otpHash,
    });

    await sendEmail(user.email, 'Verify your email — Academia', getOtpHtml(otp));

    sendSuccess(
      res,
      { email: user.email },
      'Registration successful. Please verify your email with the OTP sent.',
      201
    );
  } catch (err) {
    console.error('Registration error:', err);
    sendError(res, 'Server error during registration', 500);
  }
};

// ─── POST /api/auth/verify-email ────────────────────────────────────────────
export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      sendError(res, 'Email and OTP are required', 400);
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const otpHash = hashOtp(String(otp).trim());

    const otpDoc = await Otp.findOne({ email: normalizedEmail, otpHash });
    if (!otpDoc) {
      sendError(res, 'Invalid or expired OTP', 400);
      return;
    }

    await User.findByIdAndUpdate(otpDoc.userId, { verified: true });
    await Otp.deleteMany({ userId: otpDoc.userId });

    sendSuccess(res, null, 'Email verified successfully. You can now log in.');
  } catch (err) {
    console.error('Email verification error:', err);
    sendError(res, 'Server error during verification', 500);
  }
};

// ─── POST /api/auth/resend-otp ──────────────────────────────────────────────
export const resendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      sendError(res, 'Email is required', 400);
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    if (user.verified) {
      sendError(res, 'Email is already verified', 400);
      return;
    }

    await Otp.deleteMany({ userId: user._id });

    const otp = generateOtp();
    const otpHash = hashOtp(otp);

    await Otp.create({
      email: user.email,
      userId: user._id,
      otpHash,
    });

    await sendEmail(user.email, 'New verification OTP — Academia', getOtpHtml(otp));

    sendSuccess(res, null, 'New verification OTP sent to your email.');
  } catch (err) {
    console.error('Resend OTP error:', err);
    sendError(res, 'Server error while resending OTP', 500);
  }
};

// ─── POST /api/auth/login ───────────────────────────────────────────────────
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'Email and password are required', 400);
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail, isActive: true });
    if (!user) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    if (!user.passwordHash) {
      sendError(res, 'This account uses Google Login. Please sign in with Google.', 401);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      sendError(res, 'Invalid credentials', 401);
      return;
    }

    if (!user.verified) {
      sendError(res, 'Email is not verified. Please verify your email first.', 403);
      return;
    }

    const refreshToken = signRefreshToken(user._id.toString());
    const refreshTokenHash = hashToken(refreshToken);

    const session = await Session.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      loginMethod: 'local',
    });

    const accessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());

    sendSuccess(
      res,
      {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          authProvider: user.authProvider,
          designation: user.designation,
        },
      },
      'Login successful'
    );
  } catch (err) {
    console.error('Login error:', err);
    sendError(res, 'Server error during login', 500);
  }
};

// ─── GET /api/auth/google ───────────────────────────────────────────────────
export const googleAuth = async (_req: Request, res: Response): Promise<void> => {
  try {
    const authUrl = getGoogleAuthUrl();
    res.redirect(authUrl);
  } catch (err) {
    console.error('Google OAuth URL generation error:', err);
    sendError(res, 'Failed to initialize Google authentication', 500);
  }
};

// ─── GET /api/auth/google/callback ──────────────────────────────────────────
export const googleCallback = async (req: Request, res: Response): Promise<void> => {
  const code = req.query.code as string;
  if (!code) {
    res.redirect(`${PRIMARY_FRONTEND_URL}/login?error=Google authentication failed`);
    return;
  }

  try {
    const googleProfile = await getGoogleUser(code);
    const normalizedEmail = googleProfile.email.toLowerCase().trim();

    let user = await User.findOne({
      $or: [{ googleId: googleProfile.googleId }, { email: normalizedEmail }],
    });

    if (user) {
      let needsSave = false;
      if (!user.googleId) {
        user.googleId = googleProfile.googleId;
        needsSave = true;
      }
      if (!user.avatar && googleProfile.avatar) {
        user.avatar = googleProfile.avatar;
        needsSave = true;
      }
      if (user.authProvider === 'local') {
        user.authProvider = 'both';
        needsSave = true;
      }
      if (!user.verified) {
        user.verified = true;
        needsSave = true;
      }
      if (needsSave) {
        await user.save();
      }
    } else {
      user = await User.create({
        name: googleProfile.name,
        email: normalizedEmail,
        googleId: googleProfile.googleId,
        avatar: googleProfile.avatar,
        verified: true,
        authProvider: 'google',
      });
    }

    const refreshToken = signRefreshToken(user._id.toString());
    const refreshTokenHash = hashToken(refreshToken);

    const session = await Session.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      loginMethod: 'google',
    });

    const accessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
    res.redirect(`${PRIMARY_FRONTEND_URL}/auth/callback?token=${accessToken}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.redirect(`${PRIMARY_FRONTEND_URL}/login?error=Google login failed`);
  }
};

// ─── POST /api/auth/refresh-token ───────────────────────────────────────────
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      sendError(res, 'Refresh token not found', 401);
      return;
    }

    let decoded: { userId: string };
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };
    } catch {
      sendError(res, 'Invalid or expired refresh token', 401);
      return;
    }

    const tokenHash = hashToken(token);
    const session = await Session.findOne({ refreshTokenHash: tokenHash, revoked: false });
    if (!session) {
      sendError(res, 'Session revoked or invalid', 401);
      return;
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      sendError(res, 'User no longer active', 401);
      return;
    }

    // Refresh token rotation
    const newRefreshToken = signRefreshToken(user._id.toString());
    const newRefreshTokenHash = hashToken(newRefreshToken);

    session.refreshTokenHash = newRefreshTokenHash;
    await session.save();

    const newAccessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getCookieOptions());

    sendSuccess(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (err) {
    console.error('Refresh token error:', err);
    sendError(res, 'Server error during token refresh', 500);
  }
};

// ─── GET /api/auth/me ───────────────────────────────────────────────────────
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      sendError(res, 'Not authenticated', 401);
      return;
    }

    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    const organizations = await Organization.find({ ownerId: userId, isActive: true });
    const enrollments = await Enrollment.find({ userId, status: 'ACTIVE' }).populate({
      path: 'batchId',
      select: 'name subject standard totalCourseFee organizationId',
      populate: { path: 'organizationId', select: 'name' },
    });

    sendSuccess(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        authProvider: user.authProvider,
        designation: user.designation,
        hourlyRate: user.hourlyRate,
        studentDetails: user.studentDetails,
        verified: user.verified,
      },
      organizations,
      enrollments,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    sendError(res, 'Server error fetching user profile', 500);
  }
};

// ─── POST /api/auth/logout ──────────────────────────────────────────────────
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (token) {
      const tokenHash = hashToken(token);
      await Session.findOneAndUpdate({ refreshTokenHash: tokenHash }, { revoked: true });
    }

    res.clearCookie(REFRESH_COOKIE_NAME, getClearCookieOptions());
    sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    console.error('Logout error:', err);
    sendError(res, 'Server error during logout', 500);
  }
};

// ─── POST /api/auth/logout-all ──────────────────────────────────────────────
export const logoutAll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let userId = req.user?.userId;

    if (!userId) {
      const token = req.cookies?.[REFRESH_COOKIE_NAME];
      if (token) {
        try {
          const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };
          userId = decoded.userId;
        } catch {
          // ignore error
        }
      }
    }

    if (userId) {
      await Session.updateMany({ userId, revoked: false }, { revoked: true });
    }

    res.clearCookie(REFRESH_COOKIE_NAME, getClearCookieOptions());
    sendSuccess(res, null, 'Logged out from all devices successfully');
  } catch (err) {
    console.error('Logout all error:', err);
    sendError(res, 'Server error during logout from all devices', 500);
  }
};
