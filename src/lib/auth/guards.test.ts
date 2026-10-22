import { describe, expect, it } from "vitest";

import { isSameOrigin } from "./guards";

const request = (headers: Record<string, string>) =>
  new Request("http://localhost/api/admin/x", { method: "POST", headers });

describe("isSameOrigin (CSRF check for admin Route Handlers)", () => {
  it("accepts a matching Origin and Host", () => {
    expect(isSameOrigin(request({ origin: "https://site.example", host: "site.example" }))).toBe(
      true,
    );
  });

  it("prefers X-Forwarded-Host behind the hosting proxy", () => {
    const req = request({
      origin: "https://site.example",
      host: "127.0.0.1:3000",
      "x-forwarded-host": "site.example",
    });
    expect(isSameOrigin(req)).toBe(true);
  });

  it.each([
    [{ origin: "https://evil.example", host: "site.example" }],
    [{ host: "site.example" }],
    [{ origin: "null", host: "site.example" }],
  ])("rejects %j", (headers) => {
    expect(isSameOrigin(request(headers))).toBe(false);
  });
});
