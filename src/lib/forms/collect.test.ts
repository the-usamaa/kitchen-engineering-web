import { describe, expect, it } from "vitest";

import { pageFieldSchemas } from "@/config/page-fields";
import { dateToPktInput, pktInputToDate } from "@/lib/utils/datetime";
import { collectMediaIds } from "./collect";

describe("collectMediaIds", () => {
  it("finds image ids at any depth", () => {
    const ids = collectMediaIds(pageFieldSchemas.b2b, {
      heroImageId: 3,
      services: [
        { title: "a", text: "", imageId: 7 },
        { title: "b", text: "", imageId: null },
      ],
      sectors: ["Hotels"],
    });
    expect([...ids].sort()).toEqual([3, 7]);
  });
});

describe("PKT datetime", () => {
  it("round-trips Pakistan time through UTC", () => {
    const date = pktInputToDate("2026-11-01T09:30");
    expect(date?.toISOString()).toBe("2026-11-01T04:30:00.000Z");
    expect(dateToPktInput(date)).toBe("2026-11-01T09:30");
  });
  it("rejects malformed input", () => {
    expect(pktInputToDate("tomorrow")).toBeNull();
    expect(pktInputToDate(null)).toBeNull();
  });
});
