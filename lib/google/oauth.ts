/**
 * Google OAuth2 token exchange helpers.
 *
 * Handles the authorization-code → token and refresh-token → access-token
 * flows via plain `fetch` against the Google token endpoint.
 */

import { GOOGLE_TOKEN_ENDPOINT } from "./constants";
import type { GoogleApiResult, GoogleTokenSet } from "./types";

/**
 * Exchange an authorization code for a token set.
 *
 * @param code         - The authorization code from the OAuth consent flow.
 * @param clientId     - Google OAuth client ID.
 * @param clientSecret - Google OAuth client secret.
 * @param redirectUri  - The redirect URI registered with the OAuth client.
 */
export async function exchangeCode(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string,
): Promise<GoogleApiResult<GoogleTokenSet>> {
  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "unknown error");
    return { ok: false, status: res.status, error: text };
  }

  const data = (await res.json()) as GoogleTokenSet;
  return { ok: true, data };
}

/**
 * Refresh an access token using a stored refresh token.
 *
 * @param refreshToken - The refresh token from a previous code exchange.
 * @param clientId     - Google OAuth client ID.
 * @param clientSecret - Google OAuth client secret.
 */
export async function refreshAccessToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string,
): Promise<GoogleApiResult<GoogleTokenSet>> {
  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "unknown error");
    return { ok: false, status: res.status, error: text };
  }

  const data = (await res.json()) as GoogleTokenSet;
  return { ok: true, data };
}
