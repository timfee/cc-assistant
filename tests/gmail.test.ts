import { afterEach, describe, expect, it, mock } from "bun:test";

import {
  listMessages,
  listThreads,
  listDrafts,
  getMessage,
  getThread,
  createDraft,
  sendDraft,
  buildRawMessage,
  getHeader,
  decodeBody,
} from "@/lib/google/gmail";
import { GMAIL_API_BASE } from "@/lib/google/constants";
import type { GmailMessage, GoogleCredentials } from "@/lib/google/types";

const creds: GoogleCredentials = { accessToken: "tok" };
const originalFetch = globalThis.fetch;

/** Helper: mock fetch to return a given payload. */
function mockFetchOk(payload: unknown) {
  globalThis.fetch = mock(async () =>
    new Response(JSON.stringify(payload), { status: 200 }),
  ) as typeof fetch;
}

/** Helper: capture the URL passed to fetch. */
function captureFetchUrl(): { getUrl: () => string } {
  let url = "";
  globalThis.fetch = mock(async (input: RequestInfo | URL) => {
    url = String(input);
    return new Response(JSON.stringify({}), { status: 200 });
  }) as typeof fetch;
  return { getUrl: () => url };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

// ---------------------------------------------------------------------------
// listMessages
// ---------------------------------------------------------------------------
describe("listMessages", () => {
  it("calls the correct URL with default params", async () => {
    const { getUrl } = captureFetchUrl();
    await listMessages(creds);

    expect(getUrl()).toContain(`${GMAIL_API_BASE}/users/me/messages`);
    expect(getUrl()).toContain("maxResults=20");
  });

  it("passes query and pageToken when provided", async () => {
    const { getUrl } = captureFetchUrl();
    await listMessages(creds, "is:unread", 10, "page2");

    expect(getUrl()).toContain("q=is%3Aunread");
    expect(getUrl()).toContain("maxResults=10");
    expect(getUrl()).toContain("pageToken=page2");
  });

  it("returns parsed message list on success", async () => {
    const payload = {
      messages: [{ id: "m1", threadId: "t1" }],
      resultSizeEstimate: 1,
    };
    mockFetchOk(payload);
    const result = await listMessages(creds);

    expect(result).toEqual({ ok: true, data: payload });
  });
});

// ---------------------------------------------------------------------------
// listThreads
// ---------------------------------------------------------------------------
describe("listThreads", () => {
  it("calls the threads endpoint", async () => {
    const { getUrl } = captureFetchUrl();
    await listThreads(creds, "from:alice@x.com");

    expect(getUrl()).toContain(`${GMAIL_API_BASE}/users/me/threads`);
    expect(getUrl()).toContain("q=from%3Aalice%40x.com");
  });

  it("uses default maxResults of 20", async () => {
    const { getUrl } = captureFetchUrl();
    await listThreads(creds);

    expect(getUrl()).toContain("maxResults=20");
  });
});

// ---------------------------------------------------------------------------
// getMessage
// ---------------------------------------------------------------------------
describe("getMessage", () => {
  it("includes format parameter", async () => {
    const { getUrl } = captureFetchUrl();
    await getMessage(creds, "msg123", "metadata");

    expect(getUrl()).toContain("/messages/msg123");
    expect(getUrl()).toContain("format=metadata");
  });

  it("defaults to full format", async () => {
    const { getUrl } = captureFetchUrl();
    await getMessage(creds, "msg123");

    expect(getUrl()).toContain("format=full");
  });
});

// ---------------------------------------------------------------------------
// getThread
// ---------------------------------------------------------------------------
describe("getThread", () => {
  it("fetches the thread with full format", async () => {
    const { getUrl } = captureFetchUrl();
    await getThread(creds, "thread456");

    expect(getUrl()).toContain("/threads/thread456");
    expect(getUrl()).toContain("format=full");
  });
});

// ---------------------------------------------------------------------------
// listDrafts
// ---------------------------------------------------------------------------
describe("listDrafts", () => {
  it("calls the drafts endpoint", async () => {
    const { getUrl } = captureFetchUrl();
    await listDrafts(creds);

    expect(getUrl()).toContain(`${GMAIL_API_BASE}/users/me/drafts`);
    expect(getUrl()).toContain("maxResults=20");
  });

  it("passes query filter", async () => {
    const { getUrl } = captureFetchUrl();
    await listDrafts(creds, "subject:meeting");

    expect(getUrl()).toContain("q=subject%3Ameeting");
  });
});

// ---------------------------------------------------------------------------
// createDraft
// ---------------------------------------------------------------------------
describe("createDraft", () => {
  it("sends POST with raw message and threadId", async () => {
    let capturedBody = "";
    globalThis.fetch = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body as string;
      return new Response(JSON.stringify({ id: "d1" }), { status: 200 });
    }) as typeof fetch;

    await createDraft(creds, "to@x.com", "Hi", "Body", "t1");

    const parsed = JSON.parse(capturedBody);
    expect(parsed.message.threadId).toBe("t1");
    expect(typeof parsed.message.raw).toBe("string");
  });
});

// ---------------------------------------------------------------------------
// sendDraft
// ---------------------------------------------------------------------------
describe("sendDraft", () => {
  it("sends POST with draft ID", async () => {
    let capturedBody = "";
    globalThis.fetch = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body as string;
      return new Response(JSON.stringify({ id: "m1" }), { status: 200 });
    }) as typeof fetch;

    await sendDraft(creds, "draft-1");

    expect(JSON.parse(capturedBody)).toEqual({ id: "draft-1" });
  });
});

// ---------------------------------------------------------------------------
// buildRawMessage
// ---------------------------------------------------------------------------
describe("buildRawMessage", () => {
  it("builds a basic RFC-2822 message", () => {
    const raw = buildRawMessage("bob@x.com", "Hello", "Hi Bob");
    const decoded = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));

    expect(decoded).toContain("To: bob@x.com");
    expect(decoded).toContain("Subject: Hello");
    expect(decoded).toContain("Hi Bob");
  });

  it("includes optional headers", () => {
    const raw = buildRawMessage("bob@x.com", "Re: Hello", "Reply", {
      from: "alice@x.com",
      cc: "carol@x.com",
      inReplyTo: "<msg1@x.com>",
      references: "<msg1@x.com>",
    });
    const decoded = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));

    expect(decoded).toContain("From: alice@x.com");
    expect(decoded).toContain("Cc: carol@x.com");
    expect(decoded).toContain("In-Reply-To: <msg1@x.com>");
    expect(decoded).toContain("References: <msg1@x.com>");
  });

  it("returns base64url-safe encoding (no +, /, =)", () => {
    const raw = buildRawMessage("bob@x.com", "Test", "Body content here");
    expect(raw).not.toContain("+");
    expect(raw).not.toContain("/");
    expect(raw).not.toContain("=");
  });
});

// ---------------------------------------------------------------------------
// getHeader
// ---------------------------------------------------------------------------
describe("getHeader", () => {
  const message: GmailMessage = {
    id: "msg1",
    threadId: "thread1",
    labelIds: [],
    snippet: "",
    internalDate: "0",
    payload: {
      mimeType: "text/plain",
      headers: [
        { name: "Subject", value: "Hello World" },
        { name: "From", value: "alice@example.com" },
      ],
      body: { size: 0 },
    },
  };

  it("finds a header by exact name", () => {
    expect(getHeader(message, "Subject")).toBe("Hello World");
  });

  it("is case-insensitive", () => {
    expect(getHeader(message, "subject")).toBe("Hello World");
    expect(getHeader(message, "FROM")).toBe("alice@example.com");
  });

  it("returns undefined for missing headers", () => {
    expect(getHeader(message, "X-Custom")).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// decodeBody
// ---------------------------------------------------------------------------
describe("decodeBody", () => {
  it("decodes a base64url-encoded string", () => {
    const plain = "Hello, world!";
    const encoded = btoa(plain).replace(/\+/g, "-").replace(/\//g, "_");
    expect(decodeBody(encoded)).toBe(plain);
  });

  it("handles strings with url-safe characters", () => {
    const plain = "Special chars: <>?&";
    const encoded = btoa(plain).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(decodeBody(encoded)).toBe(plain);
  });
});
