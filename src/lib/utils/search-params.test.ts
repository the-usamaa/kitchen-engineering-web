import { describe, expect, it } from "vitest";

import { pageParam } from "./search-params";

describe("pageParam", () => {
  it("reads whole page numbers", () => {
    expect(pageParam("3")).toBe(3);
    expect(pageParam(undefined)).toBe(1);
  });

  it.each(["2.5", "-1", "0", "1e30", "abc", "", " 2"])("treats %j as page 1", (value) => {
    expect(pageParam(value)).toBe(1);
  });

  it("caps very large pages", () => {
    expect(pageParam("999999999")).toBe(10_000);
  });
});
