/**
 * Generates a random 6-digit OTP string.
 */
export declare const generateOtp: () => string;
/**
 * Hashes an OTP string using SHA-256.
 * SHA-256 is fine here because OTPs are high-entropy random values,
 * not user-chosen passwords.
 */
export declare const hashOtp: (otp: string) => string;
/**
 * Hashes a refresh token using SHA-256 for secure DB storage.
 */
export declare const hashToken: (token: string) => string;
/**
 * Returns a styled HTML email body for OTP verification.
 */
export declare const getOtpHtml: (otp: string) => string;
//# sourceMappingURL=otp.d.ts.map