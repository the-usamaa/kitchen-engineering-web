import { describe, expect, it } from "vitest";

import { BUILD_PATH, codedPagePath } from "./paths";

describe("codedPagePath", () => {
  it("nests the setup and service pages under /services", () => {
    expect(codedPagePath("service-cold-rooms", "cold-rooms")).toBe("/services/cold-rooms");
    expect(codedPagePath("b2b", "commercial-kitchen-setup")).toBe(BUILD_PATH);
  });

  it("keeps every other page at the root", () => {
    expect(codedPagePath("home", "home")).toBe("/");
    expect(codedPagePath("services", "services")).toBe("/services");
    expect(codedPagePath("about", "about")).toBe("/about");
  });
});
