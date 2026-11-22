import { google } from 'googleapis';
import { env } from '../config/env';

/**
 * Google OAuth2 Service — handles "Login with Google" flow.
 *
 * Uses the same googleapis OAuth2 client as the email service.
 * Provides helpers to:
 *   1. Generate the Google consent URL (redirect user to Google)
 *   2. Exchange the authorization code for user profile info
 */

export interface GoogleUserProfile {
  googleId: string;   // Google's unique user identifier (sub claim)
  email: string;
  name: string;
  avatar: string;     // Profile picture URL
}

/**
 * Creates a fresh OAuth2 client configured for the Google login flow.
 * Uses the CALLBACK_URL as the redirect URI (different from email sending).
 */
const createLoginClient = () => {
  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_CALLBACK_URL
  );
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
export const getGoogleAuthUrl = (stateData?: Record<string, string>): string => {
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

/**
 * Exchanges an authorization code for the user's Google profile.
 *
 * @param code - The authorization code from Google's callback
 * @returns The user's Google profile (googleId, email, name, avatar)
 */
export const getGoogleUser = async (code: string): Promise<GoogleUserProfile> => {
  const client = createLoginClient();

  // Exchange code for tokens
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);

  // Get user info from Google's API
  const oauth2 = google.oauth2({ version: 'v2', auth: client });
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

/**
 * Parses the state parameter from Google's callback.
 *
 * @param state - The raw state string from the callback URL
 * @returns Parsed state object, or empty object if invalid
 */
export const parseOAuthState = (state?: string): Record<string, string> => {
  if (!state) return {};
  try {
    return JSON.parse(state);
  } catch {
    return {};
  }
};
