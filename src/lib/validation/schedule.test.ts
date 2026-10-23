import { describe, expect, it } from "vitest";

import { resolveSchedule } from "./schedule";

const now = new Date("2026-10-23T10:00:00Z"); // 15:00 PKT
const unsaved = { scheduledFor: null, publishedAt: null };

describe("resolveSchedule", () => {
  it("keeps a future scheduled time", () => {
    expect(
      resolveSchedule({ status: "scheduled", scheduledFor: "2026-10-24T09:30" }, unsaved, now),
    ).toEqual({
      status: "scheduled",
      scheduledFor: new Date("2026-10-24T04:30:00Z"),
      publishedAt: null,
    });
  });

  it("refuses a newly chosen past time", () => {
    expect(
      resolveSchedule({ status: "scheduled", scheduledFor: "2026-10-23T09:00" }, unsaved, now),
    ).toEqual({ error: "Must be in the future" });
  });

  it("publishes an overdue record as of its stored time instead of blocking the save", () => {
    const due = new Date("2026-10-23T04:00:00Z"); // 09:00 PKT
    expect(
      resolveSchedule(
        { status: "scheduled", scheduledFor: "2026-10-23T09:00" },
        { scheduledFor: due, publishedAt: null },
        now,
      ),
    ).toEqual({ status: "published", scheduledFor: null, publishedAt: due });
  });

  it("stamps the first publish and keeps it afterwards; clears the schedule otherwise", () => {
    expect(resolveSchedule({ status: "published", scheduledFor: null }, unsaved, now)).toEqual({
      status: "published",
      scheduledFor: null,
      publishedAt: now,
    });
    const first = new Date("2026-01-01T00:00:00Z");
    const stored = { scheduledFor: new Date("2026-12-01T00:00:00Z"), publishedAt: first };
    expect(
      resolveSchedule({ status: "draft", scheduledFor: "2026-12-01T05:00" }, stored, now),
    ).toEqual({ status: "draft", scheduledFor: null, publishedAt: first });
  });

  it("asks for a time when none is given", () => {
    expect(resolveSchedule({ status: "scheduled", scheduledFor: null }, unsaved, now)).toEqual({
      error: "Choose a publish date and time",
    });
  });
});
