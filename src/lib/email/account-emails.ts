import { button, COLORS, escapeHtml, oneLine, shell } from "./layout";

/** Dashboard account emails: the invite and the two password resets. */

type Options = { name: string; link: string; siteUrl: string };

function accountEmail(
  { name, link, siteUrl }: Options,
  copy: {
    subject: string;
    heading: string;
    intro: string;
    action: string;
    after?: string;
  },
) {
  const greeting = `Hi ${oneLine(name)},`;
  const href = escapeHtml(link);
  const footer = "Kitchen Engineering website dashboard. This is an automated message.";

  const html = shell({
    siteUrl,
    title: copy.subject,
    preheader: copy.intro,
    body: `<h1 style="margin:0 0 14px;font:600 24px/1.25 Arial,Helvetica,sans-serif">${escapeHtml(copy.heading)}</h1>
<p style="margin:0 0 12px">${escapeHtml(greeting)}</p>
<p style="margin:0 0 22px">${escapeHtml(copy.intro)}</p>
<div style="margin:0 0 14px">${button(link, copy.action, true)}</div>
<p style="margin:0 0 6px;font-size:13px;color:${COLORS.grey}">Button not working? Paste this address into your browser:</p>
<p style="margin:0 0 18px;font-size:13px;word-break:break-all"><a href="${href}" style="color:${COLORS.crimson}">${href}</a></p>
${copy.after ? `<p style="margin:0 0 16px">${escapeHtml(copy.after)}</p>` : ""}`,
    footer,
  });
  const text = [greeting, "", copy.intro, "", link, ...(copy.after ? ["", copy.after] : [])].join(
    "\n",
  );
  return { subject: copy.subject, text, html };
}

export function buildInviteEmail(o: Options) {
  return accountEmail(o, {
    subject: "You've been invited to the Kitchen Engineering dashboard",
    heading: "You've been invited",
    intro:
      "An account has been created for you on the Kitchen Engineering website dashboard. Use this link to set your password. It works once and expires in 72 hours.",
    action: "Set your password",
    after: `After that, sign in at ${o.siteUrl.replace(/\/$/, "")}/admin with this email address.`,
  });
}

export function buildAdminResetEmail(o: Options) {
  return accountEmail(o, {
    subject: "Reset your Kitchen Engineering admin password",
    heading: "Set a new password",
    intro:
      "An administrator has reset your dashboard password. Use this link to set a new one. It expires in 30 minutes and works once.",
    action: "Set a new password",
  });
}

export function buildForgotPasswordEmail(o: Options) {
  return accountEmail(o, {
    subject: "Reset your Kitchen Engineering admin password",
    heading: "Set a new password",
    intro: "Use this link to set a new password. It expires in 30 minutes and works once.",
    action: "Set a new password",
    after: "If you didn't ask for this, you can ignore this email.",
  });
}
