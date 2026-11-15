import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl, fillWhatsAppTemplate, whatsappDigits } from "./whatsapp";

describe("whatsappDigits", () => {
  it("turns a local 03xx number into 92…", () => {
    expect(whatsappDigits("0300 123 4567")).toBe("923001234567");
  });
  it("keeps an international number, digits only", () => {
    expect(whatsappDigits("+92 300 1234567")).toBe("923001234567");
  });
  it("is null when the number is empty or too short", () => {
    expect(whatsappDigits("")).toBeNull();
    expect(whatsappDigits(null)).toBeNull();
    expect(whatsappDigits("12345")).toBeNull();
  });
});

describe("buildWhatsAppUrl", () => {
  it("is null without a usable number, so callers fall back to the contact page", () => {
    expect(buildWhatsAppUrl("", "Hi")).toBeNull();
    expect(buildWhatsAppUrl(undefined, "Hi")).toBeNull();
  });
  it("encodes the message", () => {
    expect(buildWhatsAppUrl("923001234567", "Hi KE & co")).toBe(
      "https://wa.me/923001234567?text=Hi%20KE%20%26%20co",
    );
  });
});

describe("fillWhatsAppTemplate", () => {
  it("replaces every {title} and {url}", () => {
    expect(fillWhatsAppTemplate("About {title}: {url} ({title})", { title: "Oven", url: "https://x/p" })).toBe(
      "About Oven: https://x/p (Oven)",
    );
  });
});
