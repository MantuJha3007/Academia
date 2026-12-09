"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInviteCode = void 0;
const Batch_1 = __importDefault(require("../models/Batch"));
// Characters that are easy to read and not confusing
// Excludes: O (vs 0), I (vs 1 vs l), L (vs 1 vs I)
const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/**
 * Generates a random string of given length from safe characters.
 */
const randomString = (length) => {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += SAFE_CHARS.charAt(Math.floor(Math.random() * SAFE_CHARS.length));
    }
    return result;
};
/**
 * Generates a human-readable invite code for a batch.
 *
 * Format: <SUBJECT_PREFIX>-<RANDOM_4>
 * Example: MATH-XK92, PHY-A7B3, SCI-9KM2
 *
 * The code is:
 * - Easy to read aloud (no confusing characters)
 * - Easy to type (uppercase only, short)
 * - Unique (checked against DB, regenerated on collision)
 *
 * @param subject - The batch subject (used for the prefix)
 * @param maxRetries - Maximum collision retries (default 10)
 * @returns A unique invite code
 */
const generateInviteCode = async (subject, maxRetries = 10) => {
    // Take first 3-4 chars of subject, strip non-alpha, uppercase
    const prefix = subject
        .replace(/[^a-zA-Z]/g, '')
        .substring(0, 4)
        .toUpperCase()
        || 'BATCH'; // fallback if subject has no alpha chars
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        const code = `${prefix}-${randomString(4)}`;
        // Check for collision
        const exists = await Batch_1.default.findOne({ inviteCode: code });
        if (!exists) {
            return code;
        }
    }
    // Extremely unlikely: all retries collided. Use longer random part.
    return `${prefix}-${randomString(6)}`;
};
exports.generateInviteCode = generateInviteCode;
//# sourceMappingURL=inviteCode.js.map