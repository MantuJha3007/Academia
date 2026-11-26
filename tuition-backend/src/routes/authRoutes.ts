import { Router } from 'express';
import {
  register,
  verifyEmail,
  resendOtp,
  login,
  googleAuth,
  googleCallback,
  refreshToken,
  getMe,
  logout,
  logoutAll,
} from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// ─── Public Auth Routes ─────────────────────────────────────────────────────
router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/resend-otp', resendOtp);
router.post('/login', login);

// ─── Google OAuth Routes ────────────────────────────────────────────────────
router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);

// ─── Token & Session Routes ─────────────────────────────────────────────────
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);
router.post('/logout-all', logoutAll);

// ─── Protected Routes ───────────────────────────────────────────────────────
router.get('/me', authenticate, getMe);

export default router;
