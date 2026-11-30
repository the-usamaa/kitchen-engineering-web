import type { EnquiryForEmail } from "./enquiry-notification";
import { asksForService } from "@/config/constants";
import { whatsappDigits } from "@/lib/site/whatsapp";
import { button, COLORS as C, escapeHtml, oneLine, shell } from "./layout";

export { escapeHtml, oneLine };

/**
 * HTML and text for the two enquiry emails (docs/08, docs/06):
 * - to the business: all the details, Reply-To is the visitor so "Reply" answers them;
 * - to the visitor: a thank-you with a copy of what they sent and what happens next.
 * The shared look lives in `layout.ts`.
 */

const TYPE_LABELS = {
  general: "General enquiry",
  product: "Equipment enquiry",
  b2b: "B2B / project enquiry",
} as const;

/** A contact or service-page enquiry that ticked a real service gets its own wording. */
const labelFor = (e: EnquiryForEmail) =>
  asksForService(e.services) ? "Service enquiry" : TYPE_LABELS[e.type];

const servicesList = (e: EnquiryForEmail) =>
  e.services?.length ? oneLine(e.services.join(", "), 240) : null;

const multiline = (value: string) => escapeHtml(value.trim()).replace(/\r?\n/g, "<br>");

function detailRows(rows: [string, string | null | undefined][]) {
  return rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 14px 8px 0;vertical-align:top;font:600 11px/1.5 Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;color:${C.grey};white-space:nowrap">${escapeHtml(k)}</td><td style="padding:8px 0;font:15px/1.5 Arial,Helvetica,sans-serif;color:${C.ash}">${v}</td></tr>`,
    )
    .join("");
}

const messageBlock = (message: string) =>
  `<div style="margin:6px 0 4px;padding:16px 18px;background:${C.soft};border-left:3px solid ${C.crimson};font:15px/1.65 Arial,Helvetica,sans-serif;color:${C.ash}">${multiline(message)}</div>`;

const customisationBlock = (value: string | null | undefined) =>
  value
    ? `<div style="margin:6px 0 12px;padding:16px 18px;border:2px solid ${C.crimson};font:15px/1.65 Arial,Helvetica,sans-serif;color:${C.ash}"><strong style="display:block;margin:0 0 6px;font:600 11px/1.5 Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;color:${C.crimson}">Customisation requested</strong>${multiline(value)}</div>`
    : "";

const customisationLines = (value: string | null | undefined) =>
  value ? ["CUSTOMISATION REQUESTED:", value.trim(), ""] : [];

/** Email to the business. Reply-To is set by the caller to the visitor's address. */
export function buildAdminEmail(e: EnquiryForEmail, siteUrl: string) {
  const label = labelFor(e);
  const isService = asksForService(e.services);
  const services = servicesList(e);
  const about = e.productTitle ?? (isService ? services : null);
  // The contact and service forms ask what kind of business it is, not a company name.
  const companyLabel = e.services?.length ? "Business" : "Company";
  const subject = oneLine(
    `New ${label.toLowerCase()}${e.customisation ? " (customisation)" : ""} from ${e.name}${about ? ` – ${about}` : ""}`,
    150,
  );
  const wa = whatsappDigits(e.phone);
  const dashboard = `${siteUrl.replace(/\/$/, "")}/admin/enquiries/${e.id}`;
  const campaign = [e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ");
  const name = oneLine(e.name);

  const rows: [string, string | null][] = [
    ["Name", escapeHtml(name)],
    [
      "Email",
      e.email
        ? `<a href="mailto:${escapeHtml(e.email)}" style="color:${C.crimson}">${escapeHtml(e.email)}</a>`
        : null,
    ],
    ["Phone", e.phone ? escapeHtml(oneLine(e.phone, 40)) : null],
    [isService ? "Services" : "About", services ? escapeHtml(services) : null],
    ["Needs", e.need ? escapeHtml(oneLine(e.need)) : null],
    [companyLabel, e.company ? escapeHtml(oneLine(e.company)) : null],
    ["City", e.city ? escapeHtml(oneLine(e.city)) : null],
    ["Equipment", e.productTitle ? escapeHtml(oneLine(e.productTitle, 160)) : null],
  ];
  const buttons = [
    e.email ? button(`mailto:${e.email}`, `Reply to ${name.split(" ")[0] || "them"}`, true) : "",
    wa ? button(`https://wa.me/${wa}`, "WhatsApp", false) : "",
    button(dashboard, "Open in dashboard", false),
  ].join("");

  const html = shell({
    siteUrl,
    title: subject,
    preheader: `${name}: ${oneLine(e.message, 90)}`,
    body: `<p style="margin:0 0 4px;font:600 11px/1.4 Arial,Helvetica,sans-serif;letter-spacing:0.16em;text-transform:uppercase;color:${C.crimson}">${escapeHtml(label)} #${e.id}</p>
<h1 style="margin:0 0 6px;font:600 24px/1.25 Arial,Helvetica,sans-serif">${escapeHtml(name)} ${isService ? "is asking about a service" : "sent an enquiry"}</h1>
<p style="margin:0 0 20px;color:${C.grey};font-size:14px">${e.email ? "Press Reply: your answer goes straight to them." : "No email was given; use the phone or WhatsApp."}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px">${detailRows(rows)}</table>
${customisationBlock(e.customisation)}
${messageBlock(e.message)}
<div style="margin:22px 0 8px">${buttons}</div>`,
    footer: `Came from: ${escapeHtml(e.sourcePage ?? "unknown page")}${e.referrer ? ` · referrer ${escapeHtml(e.referrer)}` : ""}${campaign ? ` · campaign ${escapeHtml(campaign)}` : ""}`,
  });

  const text = [
    `${label} #${e.id}`,
    e.email
      ? "Reply to this email to answer them directly."
      : "No email was given: use the phone or WhatsApp.",
    "",
    `Name:    ${name}`,
    `Email:   ${e.email ? oneLine(e.email, 254) : "-"}`,
    e.phone ? `Phone:   ${oneLine(e.phone, 40)}` : null,
    services ? `${isService ? "Services" : "About"}: ${services}` : null,
    e.need ? `Needs:   ${oneLine(e.need)}` : null,
    e.company ? `${companyLabel}: ${oneLine(e.company)}` : null,
    e.city ? `City:    ${oneLine(e.city)}` : null,
    e.productTitle ? `Equipment: ${oneLine(e.productTitle, 160)}` : null,
    "",
    ...customisationLines(e.customisation),
    "Message:",
    e.message.trim(),
    "",
    `Page:     ${e.sourcePage ?? "unknown"}`,
    e.referrer ? `Referrer: ${e.referrer}` : null,
    campaign ? `Campaign: ${campaign}` : null,
    wa ? `WhatsApp: https://wa.me/${wa}` : null,
    `Dashboard: ${dashboard}`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  // Display name is sanitised; the address was validated by the form schema.
  const replyTo = e.email ? { name: name.replace(/["<>\\]/g, ""), address: e.email } : undefined;
  return { subject, html, text, replyTo };
}

/** Thank-you copy for the visitor. Only built when they gave an email address. */
export function buildConfirmationEmail(
  e: EnquiryForEmail,
  opts: {
    siteUrl: string;
    phoneDisplay: string;
    phoneTel: string;
    whatsappUrl: string | null;
    email: string;
  },
) {
  const first = oneLine(e.name, 40).split(" ")[0] || "there";
  const label = labelFor(e);
  const isService = asksForService(e.services);
  const services = servicesList(e);
  const noun = isService ? "service enquiry" : "enquiry";
  const subject = `We've received your ${noun} | Kitchen Engineering`;
  const rows: [string, string | null][] = [
    ["Enquiry", escapeHtml(label)],
    ["Equipment", e.productTitle ? escapeHtml(oneLine(e.productTitle, 160)) : null],
    [isService ? "Services" : "About", services ? escapeHtml(services) : null],
    ["Needs", e.need ? escapeHtml(oneLine(e.need)) : null],
    ["Business", e.services?.length && e.company ? escapeHtml(oneLine(e.company)) : null],
    ["City", e.city ? escapeHtml(oneLine(e.city)) : null],
  ];
  const steps = isService
    ? [
        "The person on our team who handles that service reads your enquiry.",
        "We reply within one working day (Monday to Saturday), usually with a few questions.",
        "Where the job needs it, we arrange a site visit and measurements before any quote.",
      ]
    : [
        "We read every enquiry and match it with the right person on our team.",
        "We reply within one working day (Monday to Saturday).",
        "For a kitchen project we suggest a site visit and measurements before any quote.",
      ];
  const buttons = [
    opts.whatsappUrl ? button(opts.whatsappUrl, "Message us on WhatsApp", true) : "",
    button(`tel:${opts.phoneTel}`, opts.phoneDisplay, false),
  ].join("");

  const html = shell({
    siteUrl: opts.siteUrl,
    title: subject,
    preheader: "Thank you. Here is a copy of what you sent and what happens next.",
    body: `<h1 style="margin:0 0 12px;font:600 24px/1.25 Arial,Helvetica,sans-serif">Thank you, ${escapeHtml(first)}.</h1>
<p style="margin:0 0 18px">We've received your ${noun} and a member of our team will be in touch shortly. Here is a copy for your records.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 10px">${detailRows(rows)}</table>
${customisationBlock(e.customisation)}
${messageBlock(e.message)}
<h2 style="margin:26px 0 8px;font:600 14px/1.4 Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase">What happens next</h2>
<ol style="margin:0 0 20px;padding-left:20px;color:${C.ash}">${steps.map((s) => `<li style="margin:0 0 6px">${escapeHtml(s)}</li>`).join("")}</ol>
<p style="margin:0 0 14px">In a hurry? Reach us directly:</p>
<div style="margin:0 0 8px">${buttons}</div>`,
    footer: `Kitchen Engineering, Karachi, Pakistan · <a href="mailto:${escapeHtml(opts.email)}" style="color:${C.grey}">${escapeHtml(opts.email)}</a><br>You are receiving this because you sent an enquiry on our website. Replying to this email reaches our team.`,
  });

  const text = [
    `Thank you, ${first}.`,
    "",
    `We've received your ${noun} and a member of our team will be in touch shortly. Here is a copy for your records.`,
    "",
    `Enquiry: ${label}`,
    e.productTitle ? `Equipment: ${oneLine(e.productTitle, 160)}` : null,
    services ? `${isService ? "Services" : "About"}: ${services}` : null,
    e.need ? `Needs: ${oneLine(e.need)}` : null,
    e.services?.length && e.company ? `Business: ${oneLine(e.company)}` : null,
    e.city ? `City: ${oneLine(e.city)}` : null,
    "",
    ...customisationLines(e.customisation),
    "Your message:",
    e.message.trim(),
    "",
    "What happens next:",
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    "In a hurry?",
    opts.whatsappUrl ? `WhatsApp: ${opts.whatsappUrl}` : null,
    `Phone: ${opts.phoneDisplay}`,
    "",
    "Kitchen Engineering, Karachi, Pakistan",
  ]
    .filter((l) => l !== null)
    .join("\n");

  return { subject, html, text };
}
