import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";

import { googleFetch } from "@/lib/google/fetch";
import type { GoogleCredentials } from "@/lib/google/types";

const creds: GoogleCredentials = { accessToken: "test-token-123" };

describe("googleFetch", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("sends Authorization header with the access token", async () => {
    let capturedHeaders: Headers | undefined;

    globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = new Headers(init?.headers);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    await googleFetch("https://api.example.com/test", creds);

    expect(capturedHeaders?.get("Authorization")).toBe("Bearer test-token-123");
  });

  it("returns ok: true with parsed data on success", async () => {
    const payload = { messages: [{ id: "m1" }] };

    globalThis.fetch = mock(async () =>
      new Response(JSON.stringify(payload), { status: 200 }),
    ) as typeof fetch;

    const result = await googleFetch<typeof payload>(
      "https://api.example.com/test",
      creds,
    );

    expect(result).toEqual({ ok: true, data: payload });
  });

  it("returns ok: false with status and error text on failure", async () => {
    globalThis.fetch = mock(async () =>
      new Response("Not Found", { status: 404 }),
    ) as typeof fetch;

    const result = await googleFetch("https://api.example.com/test", creds);

    expect(result).toEqual({ ok: false, status: 404, error: "Not Found" });
  });

  it("sets Content-Type to application/json when body is present", async () => {
    let capturedHeaders: Headers | undefined;

    globalThis.fetch = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = new Headers(init?.headers);
      return new Response(JSON.stringify({}), { status: 200 });
    }) as typeof fetch;

    await googleFetch("https://api.example.com/test", creds, {
      method: "POST",
      body: JSON.stringify({ foo: "bar" }),
    });

    expect(capturedHeaders?.get("Content-Type")).toBe("application/json");
  });

  it("does not override an explicit Content-Type", async () => {
    let capturedHeaders: Headers | undefined;

    globalThis.fetch = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = new Headers(init?.headers);
      return new Response(JSON.stringify({}), { status: 200 });
    }) as typeof fetch;

    await googleFetch("https://api.example.com/test", creds, {
      method: "POST",
      body: "custom",
      headers: { "Content-Type": "text/plain" },
    });

    expect(capturedHeaders?.get("Content-Type")).toBe("text/plain");
  });

  it("handles fetch throwing an error gracefully", async () => {
    globalThis.fetch = mock(async () => {
      throw new Error("network down");
    }) as typeof fetch;

    await expect(
      googleFetch("https://api.example.com/test", creds),
    ).rejects.toThrow("network down");
  });
});
