/**
 * Writes the two enquiry emails as HTML files you can open in a browser (nothing is sent):
 *   npm run email:preview      → .email-preview/admin.html and .email-preview/visitor.html
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";

import { buildAdminEmail, buildConfirmationEmail } from "./templates";

// Previews load the logo from the preview folder itself, so no running site is needed.
const siteUrl = process.env.EMAIL_PREVIEW_SITE_URL ?? "http://localhost:4410";
const sample = {
  id: 128,
  type: "product" as const,
  name: "Ayesha Khan",
  email: "ayesha@example.com",
  need: "One machine",
  phone: "0300 1234567",
  company: "Cafe Zameen",
  city: "Karachi",
  message:
    "Hi, we are opening a cafe in Gulshan next month. Can you send the price and delivery time for the two-group espresso machine?\nWe would also like a quote for a display chiller.",
  sourcePage: "/products/two-group-espresso-machine",
  referrer: null,
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  productTitle: "Two-group espresso machine",
};

mkdirSync(".email-preview/brand", { recursive: true });
copyFileSync("public/brand/logo-light.png", ".email-preview/brand/logo-light.png");
writeFileSync(".email-preview/admin.html", buildAdminEmail(sample, siteUrl).html);
writeFileSync(
  ".email-preview/visitor.html",
  buildConfirmationEmail(sample, {
    siteUrl,
    phoneDisplay: "+92 315 3000476",
    phoneTel: "+923153000476",
    whatsappUrl: "https://wa.me/923153000476",
    email: "info@kitchenengineering.com.pk",
  }).html,
);
console.log("Wrote .email-preview/admin.html and .email-preview/visitor.html");
