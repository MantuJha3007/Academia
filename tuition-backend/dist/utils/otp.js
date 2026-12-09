"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOtpHtml = exports.hashToken = exports.hashOtp = exports.generateOtp = void 0;
const crypto_1 = __importDefault(require("crypto"));
/**
 * Generates a random 6-digit OTP string.
 */
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
exports.generateOtp = generateOtp;
/**
 * Hashes an OTP string using SHA-256.
 * SHA-256 is fine here because OTPs are high-entropy random values,
 * not user-chosen passwords.
 */
const hashOtp = (otp) => {
    return crypto_1.default.createHash('sha256').update(otp).digest('hex');
};
exports.hashOtp = hashOtp;
/**
 * Hashes a refresh token using SHA-256 for secure DB storage.
 */
const hashToken = (token) => {
    return crypto_1.default.createHash('sha256').update(token).digest('hex');
};
exports.hashToken = hashToken;
/**
 * Returns a styled HTML email body for OTP verification.
 */
const getOtpHtml = (otp) => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OTP Verification — Academia</title>
  <style>
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background-color: #f4f4f4;
      margin: 0;
      padding: 20px;
    }
    .container {
      max-width: 480px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 40px 32px;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      text-align: center;
    }
    .logo {
      font-size: 28px;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 8px;
    }
    .subtitle {
      color: #666;
      font-size: 14px;
      margin-bottom: 32px;
    }
    .otp {
      font-size: 36px;
      font-weight: 700;
      letter-spacing: 8px;
      color: #1a1a2e;
      background-color: #f0f4ff;
      padding: 16px 24px;
      border-radius: 8px;
      display: inline-block;
      margin: 16px 0;
    }
    .message {
      color: #555;
      font-size: 14px;
      line-height: 1.6;
      margin-top: 24px;
    }
    .footer {
      color: #999;
      font-size: 12px;
      margin-top: 32px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">Academia</div>
    <div class="subtitle">Email Verification</div>
    <p class="message">Use the code below to verify your email address:</p>
    <div class="otp">${otp}</div>
    <p class="message">This code expires in <strong>10 minutes</strong>.</p>
    <p class="footer">If you didn't request this, you can safely ignore this email.</p>
  </div>
</body>
</html>`;
};
exports.getOtpHtml = getOtpHtml;
//# sourceMappingURL=otp.js.map