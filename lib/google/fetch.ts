/**
 * Thin fetch wrapper for Google REST APIs.
 *
 * Every public Google API helper funnels through `googleFetch` so
 * auth headers, error handling, and logging live in one place.
 */

import type { GoogleApiResult, GoogleCredentials } from "./types";

/**
 * Execute an authenticated fetch against a Google API endpoint.
 *
 * @param url      - Fully-qualified URL (base + path + query string).
 * @param creds    - OAuth2 credentials with a valid access token.
 * @param init     - Additional RequestInit options (method, body, etc.).
 * @returns A discriminated `GoogleApiResult` — never throws.
 */
export async function googleFetch<T>(
  url: string,
  creds: GoogleCredentials,
  init: RequestInit = {},
): Promise<GoogleApiResult<T>> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${creds.accessToken}`);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers });

  if (!res.ok) {
    const text = await res.text().catch(() => "unknown error");
    return { ok: false, status: res.status, error: text };
  }

  const data = (await res.json()) as T;
  return { ok: true, data };
}
