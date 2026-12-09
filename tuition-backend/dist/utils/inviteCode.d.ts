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
export declare const generateInviteCode: (subject: string, maxRetries?: number) => Promise<string>;
//# sourceMappingURL=inviteCode.d.ts.map