import { afterEach, describe, expect, it, mock } from "bun:test";

import { exchangeCode, refreshAccessToken } from "@/lib/google/oauth";
import { GOOGLE_TOKEN_ENDPOINT } from "@/lib/google/constants";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("exchangeCode", () => {
  it("sends correct params to the token endpoint", async () => {
    let capturedUrl = "";
    let capturedBody = "";

    globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedBody = init?.body as string;
      return new Response(
        JSON.stringify({
          access_token: "at",
          token_type: "Bearer",
          expires_in: 3600,
          scope: "email",
        }),
        { status: 200 },
      );
    }) as typeof fetch;

    const result = await exchangeCode(
      "auth-code",
      "client-id",
      "client-secret",
      "http://localhost/callback",
    );

    expect(capturedUrl).toBe(GOOGLE_TOKEN_ENDPOINT);
    const params = new URLSearchParams(capturedBody);
    expect(params.get("code")).toBe("auth-code");
    expect(params.get("grant_type")).toBe("authorization_code");
    expect(params.get("redirect_uri")).toBe("http://localhost/callback");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.access_token).toBe("at");
    }
  });

  it("returns error on failure", async () => {
    globalThis.fetch = mock(async () =>
      new Response("invalid_grant", { status: 400 }),
    ) as typeof fetch;

    const result = await exchangeCode("bad", "id", "secret", "http://x");
    expect(result).toEqual({ ok: false, status: 400, error: "invalid_grant" });
  });
});

describe("refreshAccessToken", () => {
  it("sends refresh_token grant type", async () => {
    let capturedBody = "";

    globalThis.fetch = mock(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedBody = init?.body as string;
      return new Response(
        JSON.stringify({
          access_token: "new-at",
          token_type: "Bearer",
          expires_in: 3600,
          scope: "email",
        }),
        { status: 200 },
      );
    }) as typeof fetch;

    const result = await refreshAccessToken("rt", "client-id", "client-secret");

    const params = new URLSearchParams(capturedBody);
    expect(params.get("grant_type")).toBe("refresh_token");
    expect(params.get("refresh_token")).toBe("rt");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.access_token).toBe("new-at");
    }
  });
});
