import { describe, expect, it } from "vitest";

import {
  buildOverview,
  leadSource,
  overviewWindows,
  pagePath,
  parseOverviewRange,
  percentChange,
  pktDayStart,
  type OverviewLeadRow,
} from "./overview";

// 25 Oct 2026, 15:00 in Karachi.
const NOW = new Date("2026-10-25T10:00:00Z");

const row = (overrides: Partial<OverviewLeadRow>): OverviewLeadRow => ({
  channel: "enquiry",
  createdAt: NOW,
  status: "new",
  enquiryType: "general",
  productId: null,
  productTitle: null,
  sourcePage: null,
  utmSource: null,
  referrer: null,
  ...overrides,
});

describe("parseOverviewRange", () => {
  it("accepts the supported ranges and falls back to 30", () => {
    expect(parseOverviewRange("7")).toBe(7);
    expect(parseOverviewRange(["90"])).toBe(90);
    expect(parseOverviewRange("365")).toBe(30);
    expect(parseOverviewRange(undefined)).toBe(30);
  });
});

describe("Pakistan-time windows", () => {
  it("starts the day at midnight in Karachi (19:00 UTC the day before)", () => {
    expect(pktDayStart(NOW).toISOString()).toBe("2026-10-24T19:00:00.000Z");
    // 23:30 UTC is already the next day in Karachi.
    expect(pktDayStart(new Date("2026-10-25T20:30:00Z")).toISOString()).toBe(
      "2026-10-25T19:00:00.000Z",
    );
  });

  it("covers today plus the previous range-1 days", () => {
    const { start, previousStart } = overviewWindows(7, NOW);
    expect(start.toISOString()).toBe("2026-10-18T19:00:00.000Z");
    expect(previousStart.toISOString()).toBe("2026-10-11T19:00:00.000Z");
  });
});

describe("leadSource", () => {
  it("prefers the UTM source, then the referrer, then Direct", () => {
    expect(leadSource({ utmSource: "facebook", referrer: "https://google.com" }, "ke.pk")).toBe(
      "Facebook",
    );
    expect(leadSource({ utmSource: null, referrer: "https://www.google.com.pk/" }, "ke.pk")).toBe(
      "Google",
    );
    expect(leadSource({ utmSource: null, referrer: null }, "ke.pk")).toBe("Direct");
    expect(leadSource({ utmSource: null, referrer: "https://www.ke.pk/b2b" }, "ke.pk")).toBe(
      "Direct",
    );
    expect(leadSource({ utmSource: "newsletter", referrer: null }, "ke.pk")).toBe("Newsletter");
    expect(leadSource({ utmSource: null, referrer: "https://foodpk.com/x" }, "ke.pk")).toBe(
      "foodpk.com",
    );
  });
});

describe("pagePath", () => {
  it("keeps only the path", () => {
    expect(pagePath("https://ke.pk/products/ovens?x=1")).toBe("/products/ovens");
    expect(pagePath("/contact")).toBe("/contact");
  });
});

describe("buildOverview", () => {
  it("splits current and previous periods and excludes spam from leads", () => {
    const overview = buildOverview(
      [
        row({}),
        row({ status: "spam" }),
        row({ channel: "whatsapp_click", status: undefined }),
        row({ createdAt: new Date("2026-10-15T10:00:00Z") }),
        row({ createdAt: new Date("2026-09-01T10:00:00Z") }),
      ],
      7,
      { now: NOW },
    );
    expect(overview.totals.leads).toEqual({ current: 2, previous: 1 });
    expect(overview.totals.enquiries).toEqual({ current: 1, previous: 1 });
    expect(overview.totals.whatsapp.current).toBe(1);
    expect(overview.pipeline).toEqual({ new: 1, read: 0, replied: 0, spam: 1 });
  });

  it("buckets by Karachi day, and by week past 30 days", () => {
    const daily = buildOverview([row({ createdAt: new Date("2026-10-24T20:00:00Z") })], 7, {
      now: NOW,
    });
    expect(daily.buckets).toHaveLength(7);
    // 01:00 on 25 Oct in Karachi → today's (last) bucket, Sunday at 1 am.
    expect(daily.series.enquiries).toEqual([0, 0, 0, 0, 0, 0, 1]);
    expect(daily.heatmap[6][1]).toBe(1);

    const weekly = buildOverview([], 90, { now: NOW });
    expect(weekly.granularity).toBe("week");
    expect(weekly.buckets).toHaveLength(13);
    expect(weekly.buckets.at(-1)!.end).toBe("2026-10-25T19:00:00.000Z");
  });

  it("computes response rate over non-spam enquiries", () => {
    const overview = buildOverview(
      [row({ status: "replied" }), row({ status: "read" }), row({ status: "spam" })],
      30,
      { now: NOW },
    );
    expect(overview.responseRate).toBe(0.5);
    expect(buildOverview([], 30, { now: NOW }).responseRate).toBeNull();
  });

  it("ranks products by total leads", () => {
    const overview = buildOverview(
      [
        row({ productId: 1, productTitle: "Oven" }),
        row({ channel: "whatsapp_click", productId: 2, productTitle: "Grill" }),
        row({ channel: "phone_click", productId: 2, productTitle: "Grill" }),
      ],
      30,
      { now: NOW },
    );
    expect(overview.products).toEqual([
      { id: 2, title: "Grill", enquiries: 0, clicks: 2 },
      { id: 1, title: "Oven", enquiries: 1, clicks: 0 },
    ]);
  });
});

describe("percentChange", () => {
  it("returns null when there is no baseline", () => {
    expect(percentChange(5, 0)).toBeNull();
    expect(percentChange(0, 0)).toBe(0);
    expect(percentChange(15, 10)).toBe(0.5);
  });
});
