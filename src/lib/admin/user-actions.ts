"use server";

import { redirect } from "next/navigation";

import { env } from "@/config/env";
import { recordAudit } from "@/db/queries/audit";
import { createUser, insertResetToken, replacePassword } from "@/db/queries/auth";
import {
  deleteUser,
  getUserForAdmin,
  isEmailTaken,
  LastAdminError,
  updateUser,
} from "@/db/queries/users";
import { generatePassword, generateToken, hashToken } from "@/lib/auth/crypto";
import { authorizeAction } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import { INVITE_TOKEN_TTL_MS, RESET_TOKEN_TTL_MS, selfChangeProblem } from "@/lib/auth/policy";
import { buildAdminResetEmail, buildInviteEmail } from "@/lib/email/account-emails";
import { isEmailConfigured, sendEmail } from "@/lib/email/send";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import { fieldErrorsFromZod } from "@/lib/validation/errors";
import { inviteUserSchema, userEditSchema } from "@/lib/validation/users";
import { shallowDiff } from "./diff";
import { withUniqueFields } from "./unique";

const FIX = "Please fix the highlighted fields.";
const ADMIN = ["admin"] as const;

/** `link` is only returned when it couldn't be emailed, so the admin can pass it on once. */
export type LinkResult = { id: number; link: string | null };

/**
 * Creates a single-use "set your password" link and emails it. Invites (users who never
 * signed in) last 72 hours, resets 30 minutes. Only the token's hash is stored.
 */
async function sendSetPasswordLink(
  user: { id: number; email: string; name: string },
  kind: "invite" | "reset",
): Promise<string | null> {
  const token = generateToken();
  const ttl = kind === "invite" ? INVITE_TOKEN_TTL_MS : RESET_TOKEN_TTL_MS;
  await insertResetToken(user.id, hashToken(token), new Date(Date.now() + ttl));
  const link = `${env.NEXT_PUBLIC_SITE_URL}/admin/reset-password?token=${token}`;

  const build = kind === "invite" ? buildInviteEmail : buildAdminResetEmail;
  const mail = build({ name: user.name, link, siteUrl: env.NEXT_PUBLIC_SITE_URL });
  const sent = await sendEmail({ to: user.email, ...mail });
  return sent && isEmailConfigured() ? null : link;
}

export async function inviteUserAction(values: unknown): Promise<ActionResult<LinkResult>> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const parsed = inviteUserSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  if (await isEmailTaken(parsed.data.email)) {
    return failure(FIX, { email: ["There's already a user with this email"] });
  }

  // Nobody knows this password; the user sets their own through the link.
  const passwordHash = await hashPassword(generatePassword(32));
  const created = await withUniqueFields(() => createUser({ ...parsed.data, passwordHash }), {
    users_email_unique: ["email", "There's already a user with this email"],
  });
  if (!created.ok) return created;
  const user = created.value;
  const link = await sendSetPasswordLink(user, "invite");
  await recordAudit({
    userId: auth.user.id,
    action: "create",
    entity: "user",
    entityId: user.id,
    diff: { email: user.email, name: user.name, role: user.role },
  });
  return success({ id: user.id, link });
}

export async function updateUserAction(id: number, values: unknown): Promise<ActionResult> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const user = Number.isInteger(id) ? await getUserForAdmin(id) : undefined;
  if (!user) return failure("This user no longer exists.");

  const parsed = userEditSchema.safeParse(values);
  if (!parsed.success) return failure(FIX, fieldErrorsFromZod(parsed.error));
  const next = parsed.data;

  const self = selfChangeProblem(auth.user.id, id, next);
  if (self) return failure(FIX, { [self.field]: [self.message] });

  try {
    await updateUser(id, next);
  } catch (error) {
    if (error instanceof LastAdminError) return failure(error.message);
    throw error;
  }
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "user",
    entityId: id,
    diff: shallowDiff({ name: user.name, role: user.role, active: user.active }, next),
  });
  return success();
}

/** Removes the user for good (see `deleteUser`); redirects to the list on success. */
export async function deleteUserAction(id: number): Promise<ActionResult> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  if (!Number.isInteger(id)) return failure("This user no longer exists.");
  if (id === auth.user.id) return failure("You can't delete your own account.");

  let removed;
  try {
    removed = await deleteUser(id, await hashPassword(generatePassword(32)));
  } catch (error) {
    if (error instanceof LastAdminError) return failure(error.message);
    throw error;
  }
  if (!removed) return failure("This user no longer exists.");
  await recordAudit({
    userId: auth.user.id,
    action: "delete",
    entity: "user",
    entityId: id,
    diff: removed,
  });
  redirect("/admin/users?deleted=1");
}

/** Signs the user out everywhere, voids their password and sends a fresh link. */
export async function resetUserPasswordAction(id: number): Promise<ActionResult<LinkResult>> {
  const auth = await authorizeAction(ADMIN);
  if ("denied" in auth) return auth.denied;

  const user = Number.isInteger(id) ? await getUserForAdmin(id) : undefined;
  if (!user) return failure("This user no longer exists.");
  if (user.id === auth.user.id) {
    return failure("Change your own password from your Account page.");
  }
  if (!user.active) return failure("Reactivate this user first.");

  await replacePassword(user.id, await hashPassword(generatePassword(32)));
  const kind = user.lastLoginAt ? "reset" : "invite";
  const link = await sendSetPasswordLink(user, kind);
  await recordAudit({
    userId: auth.user.id,
    action: "update",
    entity: "user",
    entityId: user.id,
    diff: { password: kind === "invite" ? "invite resent" : "reset by admin" },
  });
  return success({ id: user.id, link });
}
