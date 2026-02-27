/**
 * Lightweight fetch-based Gmail API wrapper.
 *
 * Uses the Gmail REST API v1 directly — no `googleapis` SDK.
 * All functions return `GoogleApiResult<T>` (never throw).
 */

import { GMAIL_API_BASE } from "./constants";
import { googleFetch } from "./fetch";
import type {
  GmailDraft,
  GmailDraftListResponse,
  GmailMessage,
  GmailMessageListResponse,
  GmailThread,
  GmailThreadListResponse,
  GoogleApiResult,
  GoogleCredentials,
} from "./types";

/** Default `me` user ID for the authenticated user. */
const ME = "me";

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

/**
 * List messages matching an optional query.
 *
 * @param creds      - OAuth2 credentials.
 * @param query      - Gmail search query (e.g. `"is:unread"`). Optional.
 * @param maxResults - Page size (default 20, max 500).
 * @param pageToken  - Pagination token from a previous response.
 */
export function listMessages(
  creds: GoogleCredentials,
  query?: string,
  maxResults: number = 20,
  pageToken?: string,
): Promise<GoogleApiResult<GmailMessageListResponse>> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query) params.set("q", query);
  if (pageToken) params.set("pageToken", pageToken);

  return googleFetch<GmailMessageListResponse>(
    `${GMAIL_API_BASE}/users/${ME}/messages?${params}`,
    creds,
  );
}

/**
 * Fetch a single message by ID.
 *
 * @param creds  - OAuth2 credentials.
 * @param id     - The Gmail message ID.
 * @param format - Response format: `"full"` | `"metadata"` | `"minimal"`.
 */
export function getMessage(
  creds: GoogleCredentials,
  id: string,
  format: "full" | "metadata" | "minimal" = "full",
): Promise<GoogleApiResult<GmailMessage>> {
  return googleFetch<GmailMessage>(
    `${GMAIL_API_BASE}/users/${ME}/messages/${id}?format=${format}`,
    creds,
  );
}

// ---------------------------------------------------------------------------
// Threads
// ---------------------------------------------------------------------------

/**
 * List threads matching an optional query.
 *
 * @param creds      - OAuth2 credentials.
 * @param query      - Gmail search query (e.g. `"is:unread"`). Optional.
 * @param maxResults - Page size (default 20, max 500).
 * @param pageToken  - Pagination token from a previous response.
 */
export function listThreads(
  creds: GoogleCredentials,
  query?: string,
  maxResults: number = 20,
  pageToken?: string,
): Promise<GoogleApiResult<GmailThreadListResponse>> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query) params.set("q", query);
  if (pageToken) params.set("pageToken", pageToken);

  return googleFetch<GmailThreadListResponse>(
    `${GMAIL_API_BASE}/users/${ME}/threads?${params}`,
    creds,
  );
}

/**
 * Fetch an entire thread (all messages) by thread ID.
 *
 * @param creds    - OAuth2 credentials.
 * @param threadId - The Gmail thread ID.
 */
export function getThread(
  creds: GoogleCredentials,
  threadId: string,
): Promise<GoogleApiResult<GmailThread>> {
  return googleFetch<GmailThread>(
    `${GMAIL_API_BASE}/users/${ME}/threads/${threadId}?format=full`,
    creds,
  );
}

// ---------------------------------------------------------------------------
// Drafts
// ---------------------------------------------------------------------------

/**
 * Build a raw RFC-2822 message, base64url-encoded, suitable for the Gmail API.
 *
 * @param to      - Recipient email address.
 * @param subject - Email subject line.
 * @param body    - Plain-text body.
 * @param options - Additional headers (from, cc, inReplyTo, references).
 */
export function buildRawMessage(
  to: string,
  subject: string,
  body: string,
  options: {
    from?: string;
    cc?: string;
    inReplyTo?: string;
    references?: string;
  } = {},
): string {
  const lines: string[] = [];
  if (options.from) lines.push(`From: ${options.from}`);
  lines.push(`To: ${to}`);
  if (options.cc) lines.push(`Cc: ${options.cc}`);
  lines.push(`Subject: ${subject}`);
  lines.push("Content-Type: text/plain; charset=utf-8");
  if (options.inReplyTo) lines.push(`In-Reply-To: ${options.inReplyTo}`);
  if (options.references) lines.push(`References: ${options.references}`);
  lines.push("", body);

  const raw = lines.join("\r\n");

  return btoa(raw)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Create a draft reply in the user's mailbox.
 *
 * @param creds    - OAuth2 credentials.
 * @param to       - Recipient email address.
 * @param subject  - Email subject line.
 * @param body     - Plain-text body.
 * @param threadId - Thread ID to associate the draft with.
 * @param options  - Extra headers (from, cc, inReplyTo, references).
 */
export function createDraft(
  creds: GoogleCredentials,
  to: string,
  subject: string,
  body: string,
  threadId: string,
  options: {
    from?: string;
    cc?: string;
    inReplyTo?: string;
    references?: string;
  } = {},
): Promise<GoogleApiResult<GmailDraft>> {
  const raw = buildRawMessage(to, subject, body, options);

  return googleFetch<GmailDraft>(
    `${GMAIL_API_BASE}/users/${ME}/drafts`,
    creds,
    {
      method: "POST",
      body: JSON.stringify({
        message: { raw, threadId },
      }),
    },
  );
}

/**
 * Send a draft that was previously created.
 *
 * @param creds   - OAuth2 credentials.
 * @param draftId - The draft ID to send.
 */
export function sendDraft(
  creds: GoogleCredentials,
  draftId: string,
): Promise<GoogleApiResult<GmailMessage>> {
  return googleFetch<GmailMessage>(
    `${GMAIL_API_BASE}/users/${ME}/drafts/send`,
    creds,
    {
      method: "POST",
      body: JSON.stringify({ id: draftId }),
    },
  );
}

/**
 * List drafts in the user's mailbox.
 *
 * @param creds      - OAuth2 credentials.
 * @param query      - Gmail search query to filter drafts. Optional.
 * @param maxResults - Page size (default 20, max 500).
 * @param pageToken  - Pagination token from a previous response.
 */
export function listDrafts(
  creds: GoogleCredentials,
  query?: string,
  maxResults: number = 20,
  pageToken?: string,
): Promise<GoogleApiResult<GmailDraftListResponse>> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query) params.set("q", query);
  if (pageToken) params.set("pageToken", pageToken);

  return googleFetch<GmailDraftListResponse>(
    `${GMAIL_API_BASE}/users/${ME}/drafts?${params}`,
    creds,
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extract a header value from a Gmail message by name.
 *
 * @param message - The Gmail message.
 * @param name    - Header name (case-insensitive).
 * @returns The header value, or `undefined` if not found.
 */
export function getHeader(
  message: GmailMessage,
  name: string,
): string | undefined {
  const lower = name.toLowerCase();
  return message.payload.headers.find(
    (h) => h.name.toLowerCase() === lower,
  )?.value;
}

/**
 * Decode a base64url-encoded Gmail body part to a UTF-8 string.
 *
 * @param data - The base64url-encoded string from `body.data`.
 * @returns Decoded plain-text string.
 */
export function decodeBody(data: string): string {
  const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64);
}
