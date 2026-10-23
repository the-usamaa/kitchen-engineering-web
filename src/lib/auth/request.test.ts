import { describe, expect, it } from "vitest";

import { clientIpFrom } from "./request";

describe("clientIpFrom (rate-limit key behind the hosting proxy)", () => {
  it("takes the address the proxy appended, not what the client sent", () => {
    expect(clientIpFrom("6.6.6.6, 203.0.113.9", null)).toBe("203.0.113.9");
    expect(clientIpFrom("1.1.1.1,2.2.2.2 , 203.0.113.9", null)).toBe("203.0.113.9");
  });

  it("uses the single entry when the client sent none", () => {
    expect(clientIpFrom("203.0.113.9", null)).toBe("203.0.113.9");
  });

  it("falls back to X-Real-IP, then null", () => {
    expect(clientIpFrom(null, "203.0.113.9")).toBe("203.0.113.9");
    expect(clientIpFrom(" , ", null)).toBeNull();
    expect(clientIpFrom(null, null)).toBeNull();
  });
});
