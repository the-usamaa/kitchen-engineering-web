import { describe, expect, it } from "vitest";

import { buildTrackingSnippet } from "./tracking-snippet";

type Calls = { scripts: string[]; gtag: unknown[][]; clarity: unknown[][] };

/** Runs the snippet against a minimal fake page, as the browser would. */
function run(snippet: string, stored: string | null): Calls {
  const scripts: string[] = [];
  const window: Record<string, unknown> = {};
  const document = {
    createElement: () => ({ src: "", async: false }),
    head: { appendChild: (el: { src: string }) => scripts.push(el.src) },
  };
  const localStorage = { getItem: () => stored };
  new Function("window", "document", "localStorage", snippet)(window, document, localStorage);
  const args = (list: unknown) =>
    Array.from((list ?? []) as ArrayLike<unknown>[], (a) => [...Array.from(a)]);
  return {
    scripts,
    gtag: args(window.dataLayer),
    clarity: args((window.clarity as { q?: unknown } | undefined)?.q),
  };
}

const ids = { ga4Id: "G-ABC123", clarityId: "abc123xyz" };
const withBanner = buildTrackingSnippet({ ...ids, requireConsent: true })!;

describe("buildTrackingSnippet", () => {
  it("shows both tags in the page source so setup checkers can find them", () => {
    expect(withBanner).toContain("https://www.googletagmanager.com/gtag/js?id=G-ABC123");
    expect(withBanner).toContain("gtag('config','G-ABC123'");
    expect(withBanner).toContain("https://www.clarity.ms/tag/abc123xyz");
  });

  it("loads without cookies before the visitor has chosen", () => {
    const calls = run(withBanner, null);
    expect(calls.scripts).toHaveLength(2);
    expect(calls.gtag[0]).toEqual([
      "consent",
      "default",
      expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" }),
    ]);
    expect(calls.clarity[0]).toEqual([
      "consentv2",
      { ad_Storage: "denied", analytics_Storage: "denied" },
    ]);
  });

  it("allows analytics cookies once accepted, never ad storage", () => {
    const calls = run(withBanner, "granted");
    expect(calls.gtag[0][2]).toMatchObject({ analytics_storage: "granted", ad_storage: "denied" });
    expect(calls.clarity[0][1]).toEqual({ ad_Storage: "denied", analytics_Storage: "granted" });
  });

  it("loads nothing for a visitor who declined", () => {
    expect(run(withBanner, "denied")).toEqual({ scripts: [], gtag: [], clarity: [] });
  });

  it("collects everything when the banner is switched off, whatever was chosen before", () => {
    const open = buildTrackingSnippet({ ...ids, requireConsent: false })!;
    for (const stored of [null, "denied"]) {
      const calls = run(open, stored);
      expect(calls.scripts).toHaveLength(2);
      expect(calls.gtag.some((c) => c[0] === "consent")).toBe(false);
      expect(calls.clarity[0]).toEqual([
        "consentv2",
        { ad_Storage: "granted", analytics_Storage: "granted" },
      ]);
    }
  });

  it("leaves out an empty or unsafe ID, and returns null with neither", () => {
    const snippet = buildTrackingSnippet({
      ga4Id: "",
      clarityId: "x');alert(1)//",
      requireConsent: true,
    });
    expect(snippet).toBeNull();
    expect(
      buildTrackingSnippet({ ga4Id: "G-ABC123", clarityId: "", requireConsent: true }),
    ).not.toContain("clarity");
  });
});
