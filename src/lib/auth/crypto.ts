import { createHash, createHmac, randomBytes } from "node:crypto";

import { env } from "@/config/env";

/** 256-bit random token, URL-safe. Used for session cookies and reset links. */
export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Tokens are high-entropy, so a plain SHA-256 is enough to store them safely. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Keyed hash so stored IPs/emails in rate-limit keys cannot be reversed by brute force. */
export function keyedHash(value: string): string {
  return createHmac("sha256", env.AUTH_SECRET).update(value).digest("hex");
}

/** Strong random password for the create-admin CLI: 24 chars from a 62-char alphabet. */
export function generatePassword(length = 24): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = randomBytes(length * 2);
  let out = "";
  for (const byte of bytes) {
    // Reject bytes that would bias the distribution.
    if (byte < 256 - (256 % alphabet.length)) out += alphabet[byte % alphabet.length];
    if (out.length === length) break;
  }
  return out;
}
