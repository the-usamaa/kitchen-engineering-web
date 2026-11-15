import { describe, expect, it } from "vitest";

import { headerState, scrollProgress, splitWords } from "./motion";

describe("headerState", () => {
  it("is clear and shown at the top", () => {
    expect(headerState(0, 0)).toEqual({ glass: false, hidden: false });
  });
  it("hides while scrolling down past the threshold", () => {
    expect(headerState(400, 900)).toEqual({ glass: true, hidden: true });
  });
  it("returns on any scroll up", () => {
    expect(headerState(900, 700)).toEqual({ glass: true, hidden: false });
  });
  it("leaves visibility alone for tiny movements", () => {
    expect(headerState(500, 503)).toEqual({ glass: true, hidden: null });
  });
  it("stays shown above the hide threshold", () => {
    expect(headerState(100, 140)).toEqual({ glass: true, hidden: false });
  });
  it("never hides at the very top, even after a fast jump down then back", () => {
    expect(headerState(2000, 10).hidden).toBe(false);
  });
  it("never hides while locked (drawer open)", () => {
    expect(headerState(400, 900, { locked: true }).hidden).toBe(false);
  });
});

describe("scrollProgress", () => {
  it("is 0 before the section scrolls", () => {
    expect(scrollProgress(0, 900, 900)).toBe(0);
  });
  it("is the share of the scroll range travelled", () => {
    expect(scrollProgress(-500, 2000, 900)).toBeCloseTo(500 / 1100);
  });
  it("clamps to 1 past the end", () => {
    expect(scrollProgress(-5000, 2000, 900)).toBe(1);
  });
  it("is 0 when the section is not taller than the viewport", () => {
    expect(scrollProgress(-100, 600, 900)).toBe(0);
  });
});

describe("splitWords", () => {
  it("splits on spaces and drops empties", () => {
    expect(splitWords("  From one  machine ")).toEqual(["From", "one", "machine"]);
  });
});
