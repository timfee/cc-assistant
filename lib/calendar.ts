/**
 * Re-exports Calendar API wrappers from the canonical `lib/google/calendar` module.
 */

export {
  createEvent,
  getEvent,
  listEvents,
  queryFreeBusy,
} from "./google/calendar";

export type {
  CalendarAttendee,
  CalendarDateTime,
  CalendarEvent,
  CalendarEventListResponse,
  FreeBusyBlock,
  FreeBusyResponse,
  GoogleApiResult,
  GoogleCredentials,
} from "./google/types";
