import { afterEach, describe, expect, it, mock } from "bun:test";

import {
  listEvents,
  getEvent,
  createEvent,
  queryFreeBusy,
} from "@/lib/google/calendar";
import { CALENDAR_API_BASE } from "@/lib/google/constants";
import type { GoogleCredentials } from "@/lib/google/types";

const creds: GoogleCredentials = { accessToken: "cal-tok" };
const originalFetch = globalThis.fetch;

function mockFetchOk(payload: unknown) {
  globalThis.fetch = mock(async () =>
    new Response(JSON.stringify(payload), { status: 200 }),
  ) as typeof fetch;
}

function captureFetchUrl(): { getUrl: () => string } {
  let url = "";
  globalThis.fetch = mock(async (input: RequestInfo | URL) => {
    url = String(input);
    return new Response(JSON.stringify({}), { status: 200 });
  }) as typeof fetch;
  return { getUrl: () => url };
}

function captureFetchRequest(): {
  getUrl: () => string;
  getInit: () => RequestInit | undefined;
} {
  let url = "";
  let init: RequestInit | undefined;
  globalThis.fetch = mock(async (input: RequestInfo | URL, i?: RequestInit) => {
    url = String(input);
    init = i;
    return new Response(JSON.stringify({}), { status: 200 });
  }) as typeof fetch;
  return { getUrl: () => url, getInit: () => init };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

// ---------------------------------------------------------------------------
// listEvents
// ---------------------------------------------------------------------------
describe("listEvents", () => {
  const timeMin = "2026-01-01T00:00:00Z";
  const timeMax = "2026-01-31T23:59:59Z";

  it("calls the correct calendar events URL with time params", async () => {
    const { getUrl } = captureFetchUrl();
    await listEvents(creds, timeMin, timeMax);

    expect(getUrl()).toContain(`${CALENDAR_API_BASE}/calendars/primary/events`);
    expect(getUrl()).toContain(`timeMin=${encodeURIComponent(timeMin)}`);
    expect(getUrl()).toContain(`timeMax=${encodeURIComponent(timeMax)}`);
    expect(getUrl()).toContain("singleEvents=true");
    expect(getUrl()).toContain("orderBy=startTime");
  });

  it("uses default maxResults of 50", async () => {
    const { getUrl } = captureFetchUrl();
    await listEvents(creds, timeMin, timeMax);

    expect(getUrl()).toContain("maxResults=50");
  });

  it("accepts a custom calendarId", async () => {
    const { getUrl } = captureFetchUrl();
    await listEvents(creds, timeMin, timeMax, "work@group.calendar.google.com");

    expect(getUrl()).toContain(
      encodeURIComponent("work@group.calendar.google.com"),
    );
  });

  it("passes pageToken when provided", async () => {
    const { getUrl } = captureFetchUrl();
    await listEvents(creds, timeMin, timeMax, "primary", 50, "next-page");

    expect(getUrl()).toContain("pageToken=next-page");
  });

  it("returns parsed event list on success", async () => {
    const payload = {
      items: [{ id: "e1", summary: "Meeting" }],
      summary: "My Calendar",
      timeZone: "America/New_York",
    };
    mockFetchOk(payload);
    const result = await listEvents(creds, timeMin, timeMax);

    expect(result).toEqual({ ok: true, data: payload });
  });
});

// ---------------------------------------------------------------------------
// getEvent
// ---------------------------------------------------------------------------
describe("getEvent", () => {
  it("fetches a single event by ID", async () => {
    const { getUrl } = captureFetchUrl();
    await getEvent(creds, "event-abc");

    expect(getUrl()).toContain("/calendars/primary/events/event-abc");
  });

  it("uses a custom calendarId", async () => {
    const { getUrl } = captureFetchUrl();
    await getEvent(creds, "event-abc", "other-cal");

    expect(getUrl()).toContain("/calendars/other-cal/events/event-abc");
  });
});

// ---------------------------------------------------------------------------
// createEvent
// ---------------------------------------------------------------------------
describe("createEvent", () => {
  it("sends POST with event data", async () => {
    const { getUrl, getInit } = captureFetchRequest();

    const eventData = {
      summary: "Standup",
      start: { dateTime: "2026-02-01T09:00:00Z" },
      end: { dateTime: "2026-02-01T09:30:00Z" },
    };

    await createEvent(creds, eventData);

    expect(getUrl()).toContain("/calendars/primary/events");
    expect(getInit()?.method).toBe("POST");

    const body = JSON.parse(getInit()?.body as string);
    expect(body.summary).toBe("Standup");
    expect(body.start.dateTime).toBe("2026-02-01T09:00:00Z");
  });

  it("includes attendees when provided", async () => {
    const { getInit } = captureFetchRequest();

    await createEvent(creds, {
      summary: "Team Sync",
      start: { dateTime: "2026-02-01T10:00:00Z" },
      end: { dateTime: "2026-02-01T10:30:00Z" },
      attendees: [{ email: "alice@x.com" }, { email: "bob@x.com" }],
    });

    const body = JSON.parse(getInit()?.body as string);
    expect(body.attendees).toEqual([
      { email: "alice@x.com" },
      { email: "bob@x.com" },
    ]);
  });
});

// ---------------------------------------------------------------------------
// queryFreeBusy
// ---------------------------------------------------------------------------
describe("queryFreeBusy", () => {
  it("sends POST to the freeBusy endpoint", async () => {
    const { getUrl, getInit } = captureFetchRequest();

    await queryFreeBusy(
      creds,
      "2026-02-01T00:00:00Z",
      "2026-02-02T00:00:00Z",
    );

    expect(getUrl()).toContain(`${CALENDAR_API_BASE}/freeBusy`);
    expect(getInit()?.method).toBe("POST");

    const body = JSON.parse(getInit()?.body as string);
    expect(body.timeMin).toBe("2026-02-01T00:00:00Z");
    expect(body.timeMax).toBe("2026-02-02T00:00:00Z");
    expect(body.items).toEqual([{ id: "primary" }]);
  });

  it("accepts custom calendar IDs", async () => {
    const { getInit } = captureFetchRequest();

    await queryFreeBusy(
      creds,
      "2026-02-01T00:00:00Z",
      "2026-02-02T00:00:00Z",
      ["cal-a", "cal-b"],
    );

    const body = JSON.parse(getInit()?.body as string);
    expect(body.items).toEqual([{ id: "cal-a" }, { id: "cal-b" }]);
  });
});

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------
describe("error handling", () => {
  it("returns ok: false when the API returns an error", async () => {
    globalThis.fetch = mock(async () =>
      new Response("Unauthorized", { status: 401 }),
    ) as typeof fetch;

    const result = await listEvents(
      creds,
      "2026-01-01T00:00:00Z",
      "2026-01-31T23:59:59Z",
    );

    expect(result).toEqual({
      ok: false,
      status: 401,
      error: "Unauthorized",
    });
  });
});
