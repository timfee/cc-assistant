import { describe, expect, it } from "bun:test";

import {
  isAuthorized,
  loadAuthorizedConfig,
  type AuthorizedConfig,
} from "./authorized";

describe("isAuthorized", () => {
  const config: AuthorizedConfig = {
    domains: ["example.com", "corp.dev"],
    emails: ["special@gmail.com"],
  };

  it("allows email matching a configured domain", () => {
    expect(isAuthorized("alice@example.com", config)).toBe(true);
  });

  it("allows email matching a second configured domain", () => {
    expect(isAuthorized("bob@corp.dev", config)).toBe(true);
  });

  it("allows a specifically listed email", () => {
    expect(isAuthorized("special@gmail.com", config)).toBe(true);
  });

  it("rejects email from an unknown domain", () => {
    expect(isAuthorized("alice@unknown.org", config)).toBe(false);
  });

  it("is case-insensitive", () => {
    expect(isAuthorized("Alice@EXAMPLE.COM", config)).toBe(true);
    expect(isAuthorized("SPECIAL@Gmail.com", config)).toBe(true);
  });

  it("handles leading/trailing whitespace", () => {
    expect(isAuthorized("  alice@example.com  ", config)).toBe(true);
  });

  it("rejects empty string", () => {
    expect(isAuthorized("", config)).toBe(false);
  });

  it("works with empty config", () => {
    const empty: AuthorizedConfig = { domains: [], emails: [] };
    expect(isAuthorized("anyone@example.com", empty)).toBe(false);
  });
});

describe("loadAuthorizedConfig", () => {
  it("parses comma-separated domains from env", () => {
    process.env.CC_AUTHORIZED_DOMAINS = "example.com, corp.dev";
    process.env.CC_AUTHORIZED_EMAILS = "";

    const config = loadAuthorizedConfig();
    expect(config.domains).toEqual(["example.com", "corp.dev"]);
    expect(config.emails).toEqual([]);

    delete process.env.CC_AUTHORIZED_DOMAINS;
    delete process.env.CC_AUTHORIZED_EMAILS;
  });

  it("parses comma-separated emails from env", () => {
    process.env.CC_AUTHORIZED_DOMAINS = "";
    process.env.CC_AUTHORIZED_EMAILS = "a@b.com, c@d.com";

    const config = loadAuthorizedConfig();
    expect(config.domains).toEqual([]);
    expect(config.emails).toEqual(["a@b.com", "c@d.com"]);

    delete process.env.CC_AUTHORIZED_DOMAINS;
    delete process.env.CC_AUTHORIZED_EMAILS;
  });

  it("returns empty arrays when env vars are missing", () => {
    delete process.env.CC_AUTHORIZED_DOMAINS;
    delete process.env.CC_AUTHORIZED_EMAILS;

    const config = loadAuthorizedConfig();
    expect(config.domains).toEqual([]);
    expect(config.emails).toEqual([]);
  });
});
