"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { env } from "@/config/env";
import { recordAudit } from "@/db/queries/audit";
import {
  consumeResetToken,
  deleteExpiredSessions,
  findUserByEmail,
  findUserById,
  insertResetToken,
  normalizeEmail,
  recordFailedLogin,
  recordSuccessfulLogin,
  replacePassword,
} from "@/db/queries/auth";
import { consumeRateLimit, deleteExpiredRateLimits } from "@/db/queries/rate-limits";
import { sendEmail } from "@/lib/email/send";
import { failure, success, type ActionResult } from "@/lib/utils/action-result";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { generateToken, hashToken, keyedHash } from "./crypto";
import { authorizeAction } from "./guards";
import { burnPasswordCheck, hashPassword, needsRehash, verifyPassword } from "./password";
import { lockoutDurationMs, RATE_LIMITS, RESET_TOKEN_TTL_MS, safeAdminRedirect } from "./policy";
import { getRequestMeta } from "./request";
import { endSession, getCurrentSession, startSession } from "./session";

// One message for unknown email, wrong password, inactive and locked accounts (no enumeration).
const INVALID_LOGIN = "Invalid email or password.";
const TOO_MANY = "Too many attempts. Please wait a few minutes and try again.";

const formValues = (formData: FormData) => Object.fromEntries(formData) as Record<string, string>;

async function withinLimit(key: string, rule: { limit: number; windowMs: number }) {
  const { allowed } = await consumeRateLimit(key, rule.limit, rule.windowMs);
  return allowed;
}

export async function loginAction(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(formValues(formData));
  if (!parsed.success) return failure(INVALID_LOGIN);
  const { email, password, next } = parsed.data;

  const { ipHash } = await getRequestMeta();
  const emailKey = keyedHash(`email:${normalizeEmail(email)}`);
  const ipOk = await withinLimit(`login:ip:${ipHash ?? "unknown"}`, RATE_LIMITS.loginPerIp);
  const emailOk = await withinLimit(`login:email:${emailKey}`, RATE_LIMITS.loginPerEmail);
  if (!ipOk || !emailOk) return failure(TOO_MANY);

  const user = await findUserByEmail(email);
  if (!user || !user.active) {
    await burnPasswordCheck(password);
    return failure(INVALID_LOGIN);
  }

  const now = new Date();
  if (user.lockedUntil && user.lockedUntil > now) {
    await burnPasswordCheck(password);
    return failure(INVALID_LOGIN);
  }

  if (!(await verifyPassword(user.passwordHash, password))) {
    const lockMs = lockoutDurationMs(user.failedLoginCount + 1);
    await recordFailedLogin(user.id, lockMs > 0 ? new Date(now.getTime() + lockMs) : null);
    return failure(INVALID_LOGIN);
  }

  const rehashed = (await needsRehash(user.passwordHash)) ? await hashPassword(password) : null;
  await recordSuccessfulLogin(user.id, rehashed);

  // Rotate: drop whatever session cookie came in, then issue a brand-new token.
  await endSession();
  await startSession(user.id);
  await recordAudit({ userId: user.id, action: "login", entity: "user", entityId: user.id });
  await deleteExpiredSessions();
  await deleteExpiredRateLimits();

  redirect(safeAdminRedirect(next));
}

export async function logoutAction(): Promise<void> {
  const session = await getCurrentSession();
  await endSession();
  if (session) {
    await recordAudit({
      userId: session.user.id,
      action: "logout",
      entity: "user",
      entityId: session.user.id,
    });
  }
  redirect("/admin/login");
}

const RESET_SENT =
  "If an account exists for that email, we've sent a link to reset the password. It expires in 30 minutes.";

export async function requestPasswordResetAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const parsed = forgotPasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) return failure("Enter a valid email address.");
  const email = normalizeEmail(parsed.data.email);

  const { ipHash } = await getRequestMeta();
  const ipOk = await withinLimit(`reset:ip:${ipHash ?? "unknown"}`, RATE_LIMITS.resetPerIp);
  const emailOk = await withinLimit(
    `reset:email:${keyedHash(`email:${email}`)}`,
    RATE_LIMITS.resetPerEmail,
  );
  if (!ipOk) return failure(TOO_MANY);
  // Hitting the per-email limit still answers normally, so it reveals nothing.
  if (!emailOk) return success({ message: RESET_SENT });

  const user = await findUserByEmail(email);
  if (user?.active) {
    // After the response, so a real account doesn't answer measurably slower than an unknown one.
    after(async () => {
      const token = generateToken();
      await insertResetToken(user.id, hashToken(token), new Date(Date.now() + RESET_TOKEN_TTL_MS));
      const link = `${env.NEXT_PUBLIC_SITE_URL}/admin/reset-password?token=${token}`;
      await sendEmail({
        to: user.email,
        subject: "Reset your Kitchen Engineering admin password",
        text: `Hi ${user.name},\n\nUse this link to set a new password. It expires in 30 minutes and works once:\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
      });
    });
  }

  return success({ message: RESET_SENT });
}

export async function resetPasswordAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", z.flattenError(parsed.error).fieldErrors);
  }

  const userId = await consumeResetToken(hashToken(parsed.data.token));
  const user = userId ? await findUserById(userId) : undefined;
  if (!user?.active) {
    return failure("This reset link is invalid or has expired. Request a new one.");
  }

  await replacePassword(user.id, await hashPassword(parsed.data.password));
  await recordAudit({
    userId: user.id,
    action: "update",
    entity: "user",
    entityId: user.id,
    diff: { password: "reset" },
  });
  redirect("/admin/login?reset=1");
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const auth = await authorizeAction();
  if ("denied" in auth) return auth.denied;

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return failure("Please fix the highlighted fields.", z.flattenError(parsed.error).fieldErrors);
  }

  const user = await findUserById(auth.user.id);
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.currentPassword))) {
    return failure("Please fix the highlighted fields.", {
      currentPassword: ["Current password is incorrect"],
    });
  }

  // Revokes every session (including other devices), then signs this browser back in.
  await replacePassword(user.id, await hashPassword(parsed.data.newPassword));
  await startSession(user.id);
  await recordAudit({
    userId: user.id,
    action: "update",
    entity: "user",
    entityId: user.id,
    diff: { password: "changed" },
  });
  return success();
}
