import { describe, expect, it } from "bun:test";

import { buildRawMessage, decodeBody, getHeader } from "./gmail";
import type { GmailMessage } from "./types";

describe("buildRawMessage", () => {
  it("builds a basic RFC-2822 message", () => {
    const raw = buildRawMessage("bob@x.com", "Hello", "Hi Bob");
    const decoded = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));

    expect(decoded).toContain("To: bob@x.com");
    expect(decoded).toContain("Subject: Hello");
    expect(decoded).toContain("Hi Bob");
  });

  it("includes optional From and Cc headers", () => {
    const raw = buildRawMessage("bob@x.com", "Re: Hello", "Reply", {
      from: "alice@x.com",
      cc: "carol@x.com",
    });
    const decoded = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));

    expect(decoded).toContain("From: alice@x.com");
    expect(decoded).toContain("Cc: carol@x.com");
  });

  it("includes In-Reply-To and References for threading", () => {
    const raw = buildRawMessage("bob@x.com", "Re: Hello", "Reply", {
      inReplyTo: "<msg1@x.com>",
      references: "<msg1@x.com>",
    });
    const decoded = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));

    expect(decoded).toContain("In-Reply-To: <msg1@x.com>");
    expect(decoded).toContain("References: <msg1@x.com>");
  });

  it("returns base64url-safe encoding", () => {
    const raw = buildRawMessage("bob@x.com", "Test", "Body content");
    expect(raw).not.toContain("+");
    expect(raw).not.toContain("/");
    expect(raw).not.toContain("=");
  });
});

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
        { name: "To", value: "bob@example.com" },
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

describe("decodeBody", () => {
  it("decodes a base64url-encoded string", () => {
    const plain = "Hello, world!";
    const encoded = btoa(plain).replace(/\+/g, "-").replace(/\//g, "_");
    expect(decodeBody(encoded)).toBe(plain);
  });
});
