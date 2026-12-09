/**
 * Google OAuth2 Service — handles "Login with Google" flow.
 *
 * Uses the same googleapis OAuth2 client as the email service.
 * Provides helpers to:
 *   1. Generate the Google consent URL (redirect user to Google)
 *   2. Exchange the authorization code for user profile info
 */
export interface GoogleUserProfile {
    googleId: string;
    email: string;
    name: string;
    avatar: string;
}
/**
 * Generates the Google OAuth consent screen URL.
 *
 * The `state` parameter carries context through the OAuth round-trip:
 * - During signup: unused (no role needed in v4)
 * - During login: unused
 *
 * State is JSON-stringified and can carry any serializable data.
 *
 * @param stateData - Optional data to pass through the OAuth flow
 * @returns The URL to redirect the user to
 */
export declare const getGoogleAuthUrl: (stateData?: Record<string, string>) => string;
/**
 * Exchanges an authorization code for the user's Google profile.
 *
 * @param code - The authorization code from Google's callback
 * @returns The user's Google profile (googleId, email, name, avatar)
 */
export declare const getGoogleUser: (code: string) => Promise<GoogleUserProfile>;
/**
 * Parses the state parameter from Google's callback.
 *
 * @param state - The raw state string from the callback URL
 * @returns Parsed state object, or empty object if invalid
 */
export declare const parseOAuthState: (state?: string) => Record<string, string>;
//# sourceMappingURL=googleAuthService.d.ts.map