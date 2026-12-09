"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutAll = exports.logout = exports.getMe = exports.refreshToken = exports.googleCallback = exports.googleAuth = exports.login = exports.resendOtp = exports.verifyEmail = exports.register = void 0;
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const Session_1 = __importDefault(require("../models/Session"));
const Otp_1 = __importDefault(require("../models/Otp"));
const Organization_1 = __importDefault(require("../models/Organization"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const env_1 = require("../config/env");
const apiResponse_1 = require("../utils/apiResponse");
const otp_1 = require("../utils/otp");
const emailService_1 = require("../services/emailService");
const googleAuthService_1 = require("../services/googleAuthService");
const REFRESH_COOKIE_NAME = 'refreshToken';
const PRIMARY_FRONTEND_URL = (env_1.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
const getClearCookieOptions = () => {
    const isProd = env_1.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: (isProd ? 'none' : 'lax'),
        path: '/',
    };
};
const getCookieOptions = () => ({
    ...getClearCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});
const signRefreshToken = (userId) => jsonwebtoken_1.default.sign({ userId, jti: crypto_1.default.randomUUID() }, env_1.env.JWT_SECRET, { expiresIn: '7d' });
const signAccessToken = (userId, email, sessionId) => jsonwebtoken_1.default.sign({ userId, email, sessionId }, env_1.env.JWT_SECRET, { expiresIn: '15m' });
// ─── POST /api/auth/register ────────────────────────────────────────────────
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            (0, apiResponse_1.sendError)(res, 'Name, email, and password are required', 400);
            return;
        }
        if (password.length < 6) {
            (0, apiResponse_1.sendError)(res, 'Password must be at least 6 characters long', 400);
            return;
        }
        const normalizedEmail = email.toLowerCase().trim();
        const existing = await User_1.default.findOne({ email: normalizedEmail });
        if (existing) {
            (0, apiResponse_1.sendError)(res, 'Email already registered', 409);
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const user = await User_1.default.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            verified: false,
            authProvider: 'local',
        });
        const otp = (0, otp_1.generateOtp)();
        const otpHash = (0, otp_1.hashOtp)(otp);
        await Otp_1.default.create({
            email: user.email,
            userId: user._id,
            otpHash,
        });
        await (0, emailService_1.sendEmail)(user.email, 'Verify your email — Academia', (0, otp_1.getOtpHtml)(otp));
        (0, apiResponse_1.sendSuccess)(res, { email: user.email }, 'Registration successful. Please verify your email with the OTP sent.', 201);
    }
    catch (err) {
        console.error('Registration error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during registration', 500);
    }
};
exports.register = register;
// ─── POST /api/auth/verify-email ────────────────────────────────────────────
const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            (0, apiResponse_1.sendError)(res, 'Email and OTP are required', 400);
            return;
        }
        const normalizedEmail = email.toLowerCase().trim();
        const otpHash = (0, otp_1.hashOtp)(String(otp).trim());
        const otpDoc = await Otp_1.default.findOne({ email: normalizedEmail, otpHash });
        if (!otpDoc) {
            (0, apiResponse_1.sendError)(res, 'Invalid or expired OTP', 400);
            return;
        }
        await User_1.default.findByIdAndUpdate(otpDoc.userId, { verified: true });
        await Otp_1.default.deleteMany({ userId: otpDoc.userId });
        (0, apiResponse_1.sendSuccess)(res, null, 'Email verified successfully. You can now log in.');
    }
    catch (err) {
        console.error('Email verification error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during verification', 500);
    }
};
exports.verifyEmail = verifyEmail;
// ─── POST /api/auth/resend-otp ──────────────────────────────────────────────
const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            (0, apiResponse_1.sendError)(res, 'Email is required', 400);
            return;
        }
        const normalizedEmail = email.toLowerCase().trim();
        const user = await User_1.default.findOne({ email: normalizedEmail });
        if (!user) {
            (0, apiResponse_1.sendError)(res, 'User not found', 404);
            return;
        }
        if (user.verified) {
            (0, apiResponse_1.sendError)(res, 'Email is already verified', 400);
            return;
        }
        await Otp_1.default.deleteMany({ userId: user._id });
        const otp = (0, otp_1.generateOtp)();
        const otpHash = (0, otp_1.hashOtp)(otp);
        await Otp_1.default.create({
            email: user.email,
            userId: user._id,
            otpHash,
        });
        await (0, emailService_1.sendEmail)(user.email, 'New verification OTP — Academia', (0, otp_1.getOtpHtml)(otp));
        (0, apiResponse_1.sendSuccess)(res, null, 'New verification OTP sent to your email.');
    }
    catch (err) {
        console.error('Resend OTP error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error while resending OTP', 500);
    }
};
exports.resendOtp = resendOtp;
// ─── POST /api/auth/login ───────────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            (0, apiResponse_1.sendError)(res, 'Email and password are required', 400);
            return;
        }
        const normalizedEmail = email.toLowerCase().trim();
        const user = await User_1.default.findOne({ email: normalizedEmail, isActive: true });
        if (!user) {
            (0, apiResponse_1.sendError)(res, 'Invalid credentials', 401);
            return;
        }
        if (!user.passwordHash) {
            (0, apiResponse_1.sendError)(res, 'This account uses Google Login. Please sign in with Google.', 401);
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            (0, apiResponse_1.sendError)(res, 'Invalid credentials', 401);
            return;
        }
        if (!user.verified) {
            (0, apiResponse_1.sendError)(res, 'Email is not verified. Please verify your email first.', 403);
            return;
        }
        const refreshToken = signRefreshToken(user._id.toString());
        const refreshTokenHash = (0, otp_1.hashToken)(refreshToken);
        const session = await Session_1.default.create({
            userId: user._id,
            refreshTokenHash,
            ip: req.ip || '',
            userAgent: req.headers['user-agent'] || '',
            loginMethod: 'local',
        });
        const accessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());
        res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
        (0, apiResponse_1.sendSuccess)(res, {
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                authProvider: user.authProvider,
                designation: user.designation,
            },
        }, 'Login successful');
    }
    catch (err) {
        console.error('Login error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during login', 500);
    }
};
exports.login = login;
// ─── GET /api/auth/google ───────────────────────────────────────────────────
const googleAuth = async (_req, res) => {
    try {
        const authUrl = (0, googleAuthService_1.getGoogleAuthUrl)();
        res.redirect(authUrl);
    }
    catch (err) {
        console.error('Google OAuth URL generation error:', err);
        (0, apiResponse_1.sendError)(res, 'Failed to initialize Google authentication', 500);
    }
};
exports.googleAuth = googleAuth;
// ─── GET /api/auth/google/callback ──────────────────────────────────────────
const googleCallback = async (req, res) => {
    const code = req.query.code;
    if (!code) {
        res.redirect(`${PRIMARY_FRONTEND_URL}/login?error=Google authentication failed`);
        return;
    }
    try {
        const googleProfile = await (0, googleAuthService_1.getGoogleUser)(code);
        const normalizedEmail = googleProfile.email.toLowerCase().trim();
        let user = await User_1.default.findOne({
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
        }
        else {
            user = await User_1.default.create({
                name: googleProfile.name,
                email: normalizedEmail,
                googleId: googleProfile.googleId,
                avatar: googleProfile.avatar,
                verified: true,
                authProvider: 'google',
            });
        }
        const refreshToken = signRefreshToken(user._id.toString());
        const refreshTokenHash = (0, otp_1.hashToken)(refreshToken);
        const session = await Session_1.default.create({
            userId: user._id,
            refreshTokenHash,
            ip: req.ip || '',
            userAgent: req.headers['user-agent'] || '',
            loginMethod: 'google',
        });
        const accessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());
        res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
        res.redirect(`${PRIMARY_FRONTEND_URL}/auth/callback?token=${accessToken}`);
    }
    catch (err) {
        console.error('Google OAuth callback error:', err);
        res.redirect(`${PRIMARY_FRONTEND_URL}/login?error=Google login failed`);
    }
};
exports.googleCallback = googleCallback;
// ─── POST /api/auth/refresh-token ───────────────────────────────────────────
const refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME];
        if (!token) {
            (0, apiResponse_1.sendError)(res, 'Refresh token not found', 401);
            return;
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        }
        catch {
            (0, apiResponse_1.sendError)(res, 'Invalid or expired refresh token', 401);
            return;
        }
        const tokenHash = (0, otp_1.hashToken)(token);
        const session = await Session_1.default.findOne({ refreshTokenHash: tokenHash, revoked: false });
        if (!session) {
            (0, apiResponse_1.sendError)(res, 'Session revoked or invalid', 401);
            return;
        }
        const user = await User_1.default.findById(decoded.userId);
        if (!user || !user.isActive) {
            (0, apiResponse_1.sendError)(res, 'User no longer active', 401);
            return;
        }
        // Refresh token rotation
        const newRefreshToken = signRefreshToken(user._id.toString());
        const newRefreshTokenHash = (0, otp_1.hashToken)(newRefreshToken);
        session.refreshTokenHash = newRefreshTokenHash;
        await session.save();
        const newAccessToken = signAccessToken(user._id.toString(), user.email, session._id.toString());
        res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getCookieOptions());
        (0, apiResponse_1.sendSuccess)(res, { accessToken: newAccessToken }, 'Token refreshed');
    }
    catch (err) {
        console.error('Refresh token error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during token refresh', 500);
    }
};
exports.refreshToken = refreshToken;
// ─── GET /api/auth/me ───────────────────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            (0, apiResponse_1.sendError)(res, 'Not authenticated', 401);
            return;
        }
        const user = await User_1.default.findById(userId).select('-passwordHash');
        if (!user) {
            (0, apiResponse_1.sendError)(res, 'User not found', 404);
            return;
        }
        const organizations = await Organization_1.default.find({ ownerId: userId, isActive: true });
        const enrollments = await Enrollment_1.default.find({ userId, status: 'ACTIVE' }).populate({
            path: 'batchId',
            select: 'name subject standard totalCourseFee organizationId',
            populate: { path: 'organizationId', select: 'name' },
        });
        (0, apiResponse_1.sendSuccess)(res, {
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
    }
    catch (err) {
        console.error('Get profile error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error fetching user profile', 500);
    }
};
exports.getMe = getMe;
// ─── POST /api/auth/logout ──────────────────────────────────────────────────
const logout = async (req, res) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME];
        if (token) {
            const tokenHash = (0, otp_1.hashToken)(token);
            await Session_1.default.findOneAndUpdate({ refreshTokenHash: tokenHash }, { revoked: true });
        }
        res.clearCookie(REFRESH_COOKIE_NAME, getClearCookieOptions());
        (0, apiResponse_1.sendSuccess)(res, null, 'Logged out successfully');
    }
    catch (err) {
        console.error('Logout error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during logout', 500);
    }
};
exports.logout = logout;
// ─── POST /api/auth/logout-all ──────────────────────────────────────────────
const logoutAll = async (req, res) => {
    try {
        let userId = req.user?.userId;
        if (!userId) {
            const token = req.cookies?.[REFRESH_COOKIE_NAME];
            if (token) {
                try {
                    const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
                    userId = decoded.userId;
                }
                catch {
                    // ignore error
                }
            }
        }
        if (userId) {
            await Session_1.default.updateMany({ userId, revoked: false }, { revoked: true });
        }
        res.clearCookie(REFRESH_COOKIE_NAME, getClearCookieOptions());
        (0, apiResponse_1.sendSuccess)(res, null, 'Logged out from all devices successfully');
    }
    catch (err) {
        console.error('Logout all error:', err);
        (0, apiResponse_1.sendError)(res, 'Server error during logout from all devices', 500);
    }
};
exports.logoutAll = logoutAll;
//# sourceMappingURL=authController.js.map