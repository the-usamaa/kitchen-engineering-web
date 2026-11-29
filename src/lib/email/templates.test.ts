import { describe, expect, it } from "vitest";

import type { EnquiryForEmail } from "./enquiry-notification";
import { buildAdminEmail, buildConfirmationEmail, escapeHtml } from "./templates";

const base: EnquiryForEmail = {
  id: 7,
  type: "product",
  name: "Ali <b>Khan</b>\r\nBcc: x@evil.test",
  email: "ali@example.com",
  need: "One machine",
  phone: "0300 1234567",
  company: null,
  city: "Karachi",
  message: "Need a price <script>alert(1)</script>",
  sourcePage: "/products/espresso",
  referrer: null,
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  productTitle: "Espresso machine",
};
const confirmation = {
  siteUrl: "https://example.com",
  phoneDisplay: "+92 315 3000476",
  phoneTel: "+923153000476",
  whatsappUrl: "https://wa.me/923153000476",
  email: "admin@example.com",
};

describe("admin email", () => {
  it("replies to the visitor and keeps header injection out of the name and subject", () => {
    const mail = buildAdminEmail(base, "https://example.com");
    expect(mail.replyTo).toEqual({
      name: "Ali bKhan/b Bcc: x@evil.test",
      address: "ali@example.com",
    });
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });
  it("escapes visitor text in the HTML", () => {
    const mail = buildAdminEmail(base, "https://example.com");
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
  });
  it("has no Reply-To when the visitor gave no email, and offers WhatsApp for the phone", () => {
    const mail = buildAdminEmail({ ...base, email: null }, "https://example.com");
    expect(mail.replyTo).toBeUndefined();
    expect(mail.html).toContain("https://wa.me/923001234567");
  });
});

describe("visitor email", () => {
  it("thanks them by first name and copies their message, escaped", () => {
    const mail = buildConfirmationEmail({ ...base, name: "Sara Ahmed" }, confirmation);
    expect(mail.html).toContain("Thank you, Sara.");
    expect(mail.html).not.toContain("<script>");
    expect(mail.text).toContain("Need a price");
  });
});

it("shows a customisation request as its own escaped block in both emails", () => {
  const enquiry = { ...base, name: "Sara", customisation: "Make it <wider>" };
  for (const mail of [
    buildAdminEmail(enquiry, "https://example.com"),
    buildConfirmationEmail(enquiry, confirmation),
  ]) {
    expect(mail.html).toContain("Customisation requested");
    expect(mail.html).toContain("Make it &lt;wider&gt;");
    expect(mail.text).toContain("CUSTOMISATION REQUESTED:");
  }
  expect(buildAdminEmail(base, "https://example.com").html).not.toContain("Customisation");
});

it("words contact and service enquiries as service emails, with no product fields", () => {
  const enquiry = {
    ...base,
    type: "b2b" as const,
    name: "Sara",
    need: null,
    productTitle: null,
    company: "Bakery",
    services: ["Cold rooms", "Kitchen ducting"],
  };
  const admin = buildAdminEmail(enquiry, "https://example.com");
  const visitor = buildConfirmationEmail(enquiry, confirmation);
  expect(admin.subject).toBe("New service enquiry from Sara – Cold rooms, Kitchen ducting");
  expect(admin.text).toContain("Services: Cold rooms, Kitchen ducting");
  expect(admin.text).toContain("Business: Bakery");
  expect(visitor.subject).toContain("service enquiry");
  expect(visitor.text).toContain("Services: Cold rooms, Kitchen ducting");
  expect(visitor.text).not.toContain("Equipment:");
});

it("keeps the general wording when only equipment is ticked", () => {
  const enquiry = {
    ...base,
    type: "general" as const,
    productTitle: null,
    services: ["Equipment"],
  };
  const mail = buildAdminEmail(enquiry, "https://example.com");
  expect(mail.subject).toContain("New general enquiry");
  expect(mail.text).toContain("About: Equipment");
});

it("escapeHtml covers quotes and angle brackets", () => {
  expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
    "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;",
  );
});
