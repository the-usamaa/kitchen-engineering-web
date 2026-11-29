import { describe, expect, it } from "vitest";

import { ENQUIRY_SERVICES } from "@/config/constants";
import { setupCopy } from "@/content/pages";
import { SERVICE_KEYS, SERVICES } from "@/content/services";
import { contactRequestSchema } from "./contact";

const base = {
  kind: "general" as const,
  name: "Ali Raza",
  phone: "0300 1234567",
  message: "Need a deck oven.",
  services: ["Equipment" as const],
};

describe("contactRequestSchema", () => {
  it("accepts a minimal valid enquiry and defaults the optional fields", () => {
    const r = contactRequestSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.email).toBe("");
      expect(r.data.city).toBe("");
    }
  });
  it("rejects a landline or foreign number", () => {
    expect(contactRequestSchema.safeParse({ ...base, phone: "021 1234567" }).success).toBe(false);
  });
  it("rejects a short name and an empty message", () => {
    expect(contactRequestSchema.safeParse({ ...base, name: "A" }).success).toBe(false);
    expect(contactRequestSchema.safeParse({ ...base, message: "  " }).success).toBe(false);
  });
  it("allows an empty email but rejects a malformed one", () => {
    expect(contactRequestSchema.safeParse({ ...base, email: "" }).success).toBe(true);
    expect(contactRequestSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
  });
  it("requires email and city when fullContact is set", () => {
    expect(contactRequestSchema.safeParse({ ...base, fullContact: true }).success).toBe(false);
    expect(
      contactRequestSchema.safeParse({
        ...base,
        fullContact: true,
        email: "a@b.pk",
        city: "Karachi",
      }).success,
    ).toBe(true);
  });
  it("only allows the general and b2b kinds", () => {
    expect(contactRequestSchema.safeParse({ ...base, kind: "product" }).success).toBe(false);
    expect(contactRequestSchema.safeParse({ ...base, kind: "b2b" }).success).toBe(true);
  });
  it("needs at least one known service", () => {
    expect(contactRequestSchema.safeParse({ ...base, services: [] }).success).toBe(false);
    expect(contactRequestSchema.safeParse({ ...base, services: ["Free money"] }).success).toBe(
      false,
    );
  });
  it("lists every service page by its name", () => {
    const names = [setupCopy.services.name, ...SERVICE_KEYS.map((k) => SERVICES[k].name)];
    expect(ENQUIRY_SERVICES).toEqual(expect.arrayContaining(names));
  });
});
