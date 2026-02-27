/**
 * Email authorization logic for cc-assistant.
 *
 * Determines whether an incoming email sender is authorized to
 * trigger the scheduling assistant. Authorization is checked against
 * a configured list of domains and/or specific email addresses.
 */

/** Configuration for the email authorization check. */
export interface AuthorizedConfig {
  /** Allowed email domains (e.g. `["example.com", "corp.dev"]`). */
  domains: string[];
  /** Specific allowed email addresses (e.g. `["alice@gmail.com"]`). */
  emails: string[];
}

/**
 * Parse authorization config from environment variables.
 *
 * Reads `CC_AUTHORIZED_DOMAINS` and `CC_AUTHORIZED_EMAILS` as
 * comma-separated strings.
 */
export function loadAuthorizedConfig(): AuthorizedConfig {
  const rawDomains = process.env.CC_AUTHORIZED_DOMAINS ?? "";
  const rawEmails = process.env.CC_AUTHORIZED_EMAILS ?? "";

  return {
    domains: rawDomains
      .split(",")
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean),
    emails: rawEmails
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  };
}

/**
 * Check whether an email address is authorized.
 *
 * @param email  - The email address to check.
 * @param config - Authorization config (domains + specific emails).
 * @returns `true` if the email matches a configured domain or address.
 */
export function isAuthorized(
  email: string,
  config: AuthorizedConfig,
): boolean {
  const normalized = email.trim().toLowerCase();

  if (config.emails.includes(normalized)) {
    return true;
  }

  const domain = normalized.split("@")[1];
  if (domain && config.domains.includes(domain)) {
    return true;
  }

  return false;
}
