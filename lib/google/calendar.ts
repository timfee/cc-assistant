/**
 * Lightweight fetch-based Google Calendar API wrapper.
 *
 * Uses the Calendar REST API v3 directly — no `googleapis` SDK.
 * All functions return `GoogleApiResult<T>` (never throw).
 */

import { CALENDAR_API_BASE } from "./constants";
import { googleFetch } from "./fetch";
import type {
  CalendarEvent,
  CalendarEventListResponse,
  FreeBusyResponse,
  GoogleApiResult,
  GoogleCredentials,
} from "./types";

/** Default calendar ID for the authenticated user. */
const PRIMARY = "primary";

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

/**
 * List calendar events within a time range.
 *
 * @param creds      - OAuth2 credentials.
 * @param timeMin    - Start of the window (ISO-8601 string).
 * @param timeMax    - End of the window (ISO-8601 string).
 * @param calendarId - Calendar ID (defaults to `"primary"`).
 * @param maxResults - Page size (default 50, max 2500).
 * @param pageToken  - Pagination token from a previous response.
 */
export function listEvents(
  creds: GoogleCredentials,
  timeMin: string,
  timeMax: string,
  calendarId: string = PRIMARY,
  maxResults: number = 50,
  pageToken?: string,
): Promise<GoogleApiResult<CalendarEventListResponse>> {
  const params = new URLSearchParams({
    timeMin,
    timeMax,
    maxResults: String(maxResults),
    singleEvents: "true",
    orderBy: "startTime",
  });
  if (pageToken) params.set("pageToken", pageToken);

  return googleFetch<CalendarEventListResponse>(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
    creds,
  );
}

/**
 * Fetch a single calendar event by ID.
 *
 * @param creds      - OAuth2 credentials.
 * @param eventId    - The event ID.
 * @param calendarId - Calendar ID (defaults to `"primary"`).
 */
export function getEvent(
  creds: GoogleCredentials,
  eventId: string,
  calendarId: string = PRIMARY,
): Promise<GoogleApiResult<CalendarEvent>> {
  return googleFetch<CalendarEvent>(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
    creds,
  );
}

/**
 * Create a new calendar event.
 *
 * @param creds      - OAuth2 credentials.
 * @param event      - Partial event data (summary, start, end, attendees, etc.).
 * @param calendarId - Calendar ID (defaults to `"primary"`).
 */
export function createEvent(
  creds: GoogleCredentials,
  event: {
    summary: string;
    description?: string;
    location?: string;
    start: { dateTime: string; timeZone?: string };
    end: { dateTime: string; timeZone?: string };
    attendees?: { email: string }[];
  },
  calendarId: string = PRIMARY,
): Promise<GoogleApiResult<CalendarEvent>> {
  return googleFetch<CalendarEvent>(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events`,
    creds,
    {
      method: "POST",
      body: JSON.stringify(event),
    },
  );
}

// ---------------------------------------------------------------------------
// Free / Busy
// ---------------------------------------------------------------------------

/**
 * Query free/busy information for one or more calendars.
 *
 * @param creds       - OAuth2 credentials.
 * @param timeMin     - Start of the query window (ISO-8601 string).
 * @param timeMax     - End of the query window (ISO-8601 string).
 * @param calendarIds - Calendar IDs to query (defaults to `["primary"]`).
 */
export function queryFreeBusy(
  creds: GoogleCredentials,
  timeMin: string,
  timeMax: string,
  calendarIds: string[] = [PRIMARY],
): Promise<GoogleApiResult<FreeBusyResponse>> {
  return googleFetch<FreeBusyResponse>(
    `${CALENDAR_API_BASE}/freeBusy`,
    creds,
    {
      method: "POST",
      body: JSON.stringify({
        timeMin,
        timeMax,
        items: calendarIds.map((id) => ({ id })),
      }),
    },
  );
}
