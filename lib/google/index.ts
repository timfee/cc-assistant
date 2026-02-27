/**
 * Google API wrappers for cc-assistant.
 *
 * Re-exports all public APIs from the Gmail, Calendar, OAuth, and
 * authorization modules.
 */

export {
  buildRawMessage,
  createDraft,
  decodeBody,
  getHeader,
  getMessage,
  getThread,
  listDrafts,
  listMessages,
  listThreads,
  sendDraft,
} from "./gmail";

export {
  createEvent,
  getEvent,
  listEvents,
  queryFreeBusy,
} from "./calendar";

export { exchangeCode, refreshAccessToken } from "./oauth";

export {
  isAuthorized,
  loadAuthorizedConfig,
  type AuthorizedConfig,
} from "./authorized";

export type {
  CalendarAttendee,
  CalendarDateTime,
  CalendarEvent,
  CalendarEventListResponse,
  FreeBusyBlock,
  FreeBusyResponse,
  GmailDraft,
  GmailDraftListResponse,
  GmailHeader,
  GmailMessage,
  GmailMessageListResponse,
  GmailMessagePart,
  GmailMessageRef,
  GmailThread,
  GmailThreadListResponse,
  GmailThreadRef,
  GoogleApiResult,
  GoogleCredentials,
  GoogleTokenSet,
} from "./types";
