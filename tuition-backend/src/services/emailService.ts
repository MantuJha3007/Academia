import { google } from 'googleapis';
import { env } from '../config/env';

/**
 * Email Service — sends emails via the Gmail HTTP API (REST).
 *
 * Uses the `googleapis` package to call gmail.users.messages.send().
 * No SMTP, no Nodemailer — pure HTTP REST calls.
 *
 * Requires these env vars:
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GOOGLE_USER
 */

// Create a shared OAuth2 client for the Gmail API
const oauth2Client = new google.auth.OAuth2(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: env.GOOGLE_REFRESH_TOKEN,
});

const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

/**
 * Builds a base64url-encoded MIME message string.
 */
const buildMimeMessage = (to: string, subject: string, htmlBody: string): string => {
  const messageParts = [
    `From: Academia <${env.GOOGLE_USER}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    '',
    htmlBody,
  ];

  const message = messageParts.join('\r\n');

  // Base64url encode (replace +/ with -_ and remove trailing =)
  const encoded = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return encoded;
};

/**
 * Sends an email via the Gmail HTTP API.
 *
 * @param to - Recipient email address
 * @param subject - Email subject line
 * @param htmlBody - HTML content of the email
 */
export const sendEmail = async (
  to: string,
  subject: string,
  htmlBody: string
): Promise<void> => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_REFRESH_TOKEN) {
    console.warn('⚠️  Gmail API credentials not configured — skipping email send.');
    console.log(`📧 [DEV] Would have sent to: ${to} | Subject: ${subject}`);
    return;
  }

  try {
    const raw = buildMimeMessage(to, subject, htmlBody);

    await gmail.users.messages.send({
      userId: 'me',
      requestBody: { raw },
    });

    console.log(`📧 Email sent to: ${to}`);
  } catch (error) {
    console.error('❌ Failed to send email via Gmail API:', error);
    throw new Error('Failed to send email');
  }
};
