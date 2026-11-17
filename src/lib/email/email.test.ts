import { describe, expect, it } from "vitest";

import { csvCell, toCsv } from "@/lib/utils/csv";
import { buildEnquiryNotification } from "./enquiry-notification";

const enquiry = {
  id: 7,
  type: "product" as const,
  name: "Ayesha Khan",
  email: "ayesha@example.com",
  phone: "+92 300 0000001",
  company: null,
  city: "Karachi",
  message: "Quote for two machines please.\nInstallation in Clifton.",
  sourcePage: "https://site.example/products/coffee/espresso",
  referrer: "https://www.google.com/",
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: null,
  productTitle: "Two-Group Espresso Machine",
};

describe("buildEnquiryNotification", () => {
  it("includes the details, the source and a dashboard link", () => {
    const { subject, text } = buildEnquiryNotification(enquiry, "https://site.example");
    expect(subject).toBe("New equipment enquiry from Ayesha Khan – Two-Group Espresso Machine");
    expect(text).toContain("Phone:   +92 300 0000001");
    expect(text).toContain("Page:     https://site.example/products/coffee/espresso");
    expect(text).toContain("Campaign: google / cpc");
    expect(text).toContain("https://site.example/admin/enquiries/7");
    expect(text).not.toContain("Company:");
  });

  it("keeps the subject on one line whatever the visitor typed", () => {
    const { subject } = buildEnquiryNotification(
      { ...enquiry, name: "Evil\r\nBcc: victim@example.com" },
      "https://site.example",
    );
    expect(subject).not.toMatch(/[\r\n]/);
  });
});

describe("csv", () => {
  it.each([
    ["plain", "plain"],
    ['say "hi"', '"say ""hi"""'],
    ["a,b", '"a,b"'],
    ['=HYPERLINK("x")', '"\'=HYPERLINK(""x"")"'],
    ["+92 300", "'+92 300"],
    ["-1", "'-1"],
    ["@SUM(A1)", "'@SUM(A1)"],
    [null, ""],
  ])("csvCell(%j)", (input, expected) => {
    expect(csvCell(input)).toBe(expected);
  });

  it("writes a BOM and CRLF rows", () => {
    expect(toCsv(["a", "b"], [[1, "x"]])).toBe("﻿a,b\r\n1,x\r\n");
  });
});
