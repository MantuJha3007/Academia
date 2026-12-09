"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
// ─── Public Auth Routes ─────────────────────────────────────────────────────
router.post('/register', authController_1.register);
router.post('/verify-email', authController_1.verifyEmail);
router.post('/resend-otp', authController_1.resendOtp);
router.post('/login', authController_1.login);
// ─── Google OAuth Routes ────────────────────────────────────────────────────
router.get('/google', authController_1.googleAuth);
router.get('/google/callback', authController_1.googleCallback);
// ─── Token & Session Routes ─────────────────────────────────────────────────
router.post('/refresh-token', authController_1.refreshToken);
router.post('/logout', authController_1.logout);
router.post('/logout-all', authController_1.logoutAll);
// ─── Protected Routes ───────────────────────────────────────────────────────
router.get('/me', authMiddleware_1.authenticate, authController_1.getMe);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map