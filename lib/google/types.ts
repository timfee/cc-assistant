/**
 * Shared types for Google API fetch wrappers (Gmail + Calendar).
 *
 * All types mirror the subset of the REST API responses we actually use,
 * keeping the surface area small and explicit.
 */

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/** OAuth2 token set returned by the Google token endpoint. */
export interface GoogleTokenSet {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
}

/** Minimal credentials needed to call Google APIs on behalf of a user. */
export interface GoogleCredentials {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

// ---------------------------------------------------------------------------
// Gmail
// ---------------------------------------------------------------------------

/** Abbreviated message returned by `messages.list`. */
export interface GmailMessageRef {
  id: string;
  threadId: string;
}

/** A single header from a Gmail message payload. */
export interface GmailHeader {
  name: string;
  value: string;
}

/** Body part of a Gmail message payload. */
export interface GmailMessagePart {
  mimeType: string;
  body: { data?: string; size: number };
  parts?: GmailMessagePart[];
  headers?: GmailHeader[];
}

/** Full Gmail message resource. */
export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  payload: {
    mimeType: string;
    headers: GmailHeader[];
    body: { data?: string; size: number };
    parts?: GmailMessagePart[];
  };
  internalDate: string;
}

/** Response from `messages.list`. */
export interface GmailMessageListResponse {
  messages?: GmailMessageRef[];
  nextPageToken?: string;
  resultSizeEstimate: number;
}

/** Full Gmail thread resource. */
export interface GmailThread {
  id: string;
  messages: GmailMessage[];
}

/** A Gmail draft resource. */
export interface GmailDraft {
  id: string;
  message: GmailMessage;
}

/** Response from `drafts.list`. */
export interface GmailDraftListResponse {
  drafts?: GmailDraft[];
  nextPageToken?: string;
  resultSizeEstimate: number;
}

/** Abbreviated thread returned by `threads.list`. */
export interface GmailThreadRef {
  id: string;
  snippet: string;
  historyId: string;
}

/** Response from `threads.list`. */
export interface GmailThreadListResponse {
  threads?: GmailThreadRef[];
  nextPageToken?: string;
  resultSizeEstimate: number;
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

/** DateTime wrapper used by Calendar events. */
export interface CalendarDateTime {
  dateTime?: string;
  date?: string;
  timeZone?: string;
}

/** Attendee on a Calendar event. */
export interface CalendarAttendee {
  email: string;
  displayName?: string;
  responseStatus?: "needsAction" | "declined" | "tentative" | "accepted";
  self?: boolean;
}

/** A Google Calendar event resource. */
export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: CalendarDateTime;
  end: CalendarDateTime;
  attendees?: CalendarAttendee[];
  status: "confirmed" | "tentative" | "cancelled";
  htmlLink: string;
  created: string;
  updated: string;
}

/** Response from `events.list`. */
export interface CalendarEventListResponse {
  items: CalendarEvent[];
  nextPageToken?: string;
  summary: string;
  timeZone: string;
}

/** A single busy block returned by the FreeBusy API. */
export interface FreeBusyBlock {
  start: string;
  end: string;
}

/** Response from the FreeBusy query endpoint. */
export interface FreeBusyResponse {
  calendars: Record<
    string,
    { busy: FreeBusyBlock[]; errors?: { domain: string; reason: string }[] }
  >;
}

// ---------------------------------------------------------------------------
// Shared fetch result
// ---------------------------------------------------------------------------

/**
 * Discriminated union for Google API call results.
 * Avoids thrown exceptions so callers can pattern-match.
 */
export type GoogleApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };
