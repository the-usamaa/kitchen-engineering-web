/**
 * The one look every email from the website has: dark header with the logo, crimson rule,
 * body, footer. Table layout and inline styles only: that is what mail apps render reliably.
 */

export const COLORS = {
  ash: "#161515",
  crimson: "#d40000",
  grey: "#5c5c5c",
  line: "#e4e4e4",
  soft: "#f4f4f4",
};

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** One line, no control characters: safe in a subject, a name or a header. */
export const oneLine = (value: string, max = 80) =>
  value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export function button(href: string, label: string, primary: boolean) {
  const bg = primary ? COLORS.crimson : "#ffffff";
  const fg = primary ? "#ffffff" : COLORS.ash;
  const border = primary ? COLORS.crimson : COLORS.ash;
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:13px 22px;background:${bg};color:${fg};border:1px solid ${border};font:600 12px/1 Arial,Helvetica,sans-serif;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none">${escapeHtml(label)}</a>`;
}

export function shell(opts: {
  siteUrl: string;
  title: string;
  preheader: string;
  body: string;
  footer: string;
}) {
  const logo = `${opts.siteUrl.replace(/\/$/, "")}/brand/logo-light.png`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(opts.title)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.soft}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.soft}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">
<tr><td style="background:${COLORS.ash};padding:22px 28px;border-bottom:3px solid ${COLORS.crimson}">
<img src="${escapeHtml(logo)}" alt="Kitchen Engineering" height="30" style="display:block;height:30px;width:auto;border:0"></td></tr>
<tr><td style="padding:32px 28px 8px;font:16px/1.65 Arial,Helvetica,sans-serif;color:${COLORS.ash}">${opts.body}</td></tr>
<tr><td style="padding:16px 28px 28px;font:12px/1.6 Arial,Helvetica,sans-serif;color:${COLORS.grey};border-top:1px solid ${COLORS.line}">${opts.footer}</td></tr>
</table></td></tr></table></body></html>`;
}
