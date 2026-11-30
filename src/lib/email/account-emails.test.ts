import { describe, expect, it } from "vitest";

import { buildAdminResetEmail, buildForgotPasswordEmail, buildInviteEmail } from "./account-emails";

const opts = {
  name: "<b>Sara</b>",
  link: "https://example.com/admin/reset-password?token=abc&x=1",
  siteUrl: "https://example.com",
};
const escaped = "https://example.com/admin/reset-password?token=abc&amp;x=1";

describe.each([
  ["invite", buildInviteEmail, "72 hours"],
  ["admin reset", buildAdminResetEmail, "30 minutes"],
  ["forgot password", buildForgotPasswordEmail, "30 minutes"],
])("%s email", (_, build, expiry) => {
  const mail = build(opts);

  it("is branded, with the link as a button and as plain text", () => {
    expect(mail.html).toContain("https://example.com/brand/logo-light.png");
    expect(mail.html.split(escaped).length - 1).toBeGreaterThanOrEqual(2);
    expect(mail.html).toContain(expiry);
    expect(mail.text).toContain(opts.link);
    expect(mail.text).toContain(expiry);
  });

  it("escapes the name", () => {
    expect(mail.html).not.toContain("<b>Sara</b>");
    expect(mail.html).toContain("&lt;b&gt;Sara&lt;/b&gt;");
  });
});
