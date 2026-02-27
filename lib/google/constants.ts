/**
 * Shared constants for Google API fetch wrappers.
 */

/** Base URL for the Gmail REST API v1. */
export const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";

/** Base URL for the Google Calendar REST API v3. */
export const CALENDAR_API_BASE =
  "https://www.googleapis.com/calendar/v3";

/** Google OAuth2 token endpoint. */
export const GOOGLE_TOKEN_ENDPOINT =
  "https://oauth2.googleapis.com/token";

/** Google OAuth2 authorization endpoint. */
export const GOOGLE_AUTH_ENDPOINT =
  "https://accounts.google.com/o/oauth2/v2/auth";

/** Scopes required by cc-assistant for Gmail. */
export const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
] as const;

/** Scopes required by cc-assistant for Calendar. */
export const CALENDAR_SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
] as const;
