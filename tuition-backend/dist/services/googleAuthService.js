"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseOAuthState = exports.getGoogleUser = exports.getGoogleAuthUrl = void 0;
const googleapis_1 = require("googleapis");
const env_1 = require("../config/env");
/**
 * Creates a fresh OAuth2 client configured for the Google login flow.
 * Uses the CALLBACK_URL as the redirect URI (different from email sending).
 */
const createLoginClient = () => {
    return new googleapis_1.google.auth.OAuth2(env_1.env.GOOGLE_CLIENT_ID, env_1.env.GOOGLE_CLIENT_SECRET, env_1.env.GOOGLE_CALLBACK_URL);
};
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
const getGoogleAuthUrl = (stateData) => {
    const client = createLoginClient();
    const url = client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: [
            'openid',
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/userinfo.profile',
        ],
        state: stateData ? JSON.stringify(stateData) : undefined,
    });
    return url;
};
exports.getGoogleAuthUrl = getGoogleAuthUrl;
/**
 * Exchanges an authorization code for the user's Google profile.
 *
 * @param code - The authorization code from Google's callback
 * @returns The user's Google profile (googleId, email, name, avatar)
 */
const getGoogleUser = async (code) => {
    const client = createLoginClient();
    // Exchange code for tokens
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);
    // Get user info from Google's API
    const oauth2 = googleapis_1.google.oauth2({ version: 'v2', auth: client });
    const { data } = await oauth2.userinfo.get();
    if (!data.email || !data.id) {
        throw new Error('Failed to retrieve Google user profile');
    }
    return {
        googleId: data.id,
        email: data.email,
        name: data.name || data.email.split('@')[0],
        avatar: data.picture || '',
    };
};
exports.getGoogleUser = getGoogleUser;
/**
 * Parses the state parameter from Google's callback.
 *
 * @param state - The raw state string from the callback URL
 * @returns Parsed state object, or empty object if invalid
 */
const parseOAuthState = (state) => {
    if (!state)
        return {};
    try {
        return JSON.parse(state);
    }
    catch {
        return {};
    }
};
exports.parseOAuthState = parseOAuthState;
//# sourceMappingURL=googleAuthService.js.map