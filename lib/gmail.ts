/**
 * Re-exports Gmail API wrappers from the canonical `lib/google/gmail` module.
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
} from "./google/gmail";

export type {
  GmailDraft,
  GmailDraftListResponse,
  GmailMessage,
  GmailMessageListResponse,
  GmailMessageRef,
  GmailThread,
  GmailThreadListResponse,
  GmailThreadRef,
  GoogleApiResult,
  GoogleCredentials,
} from "./google/types";
