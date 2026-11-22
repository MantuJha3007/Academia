import crypto from 'crypto';

/**
 * Generates a random 6-digit OTP string.
 */
export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hashes an OTP string using SHA-256.
 * SHA-256 is fine here because OTPs are high-entropy random values,
 * not user-chosen passwords.
 */
export const hashOtp = (otp: string): string => {
  return crypto.createHash('sha256').update(otp).digest('hex');
};

/**
 * Hashes a refresh token using SHA-256 for secure DB storage.
 */
export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Returns a styled HTML email body for OTP verification.
 */
export const getOtpHtml = (otp: string): string => {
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
