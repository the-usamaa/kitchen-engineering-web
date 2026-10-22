import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";

import { changePasswordSchema, resetPasswordSchema } from "@/lib/validation/auth";
import { generatePassword, generateToken, hashToken, keyedHash } from "./crypto";
import { hashPassword, needsRehash, verifyPassword } from "./password";
import {
  LOCKOUT_FREE_ATTEMPTS,
  lockoutDurationMs,
  safeAdminRedirect,
  selfChangeProblem,
  SESSION_TTL_MS,
  shouldRefreshSession,
} from "./policy";

describe("password hashing", () => {
  it("hashes with argon2id and verifies", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(hash, "correct horse battery staple")).toBe(true);
    expect(await verifyPassword(hash, "wrong password")).toBe(false);
  });

  it("still verifies bcrypt hashes and flags them for rehash", async () => {
    const hash = await bcrypt.hash("fallback password", 4);
    expect(await verifyPassword(hash, "fallback password")).toBe(true);
    expect(await needsRehash(hash)).toBe(true);
  });

  it("rejects unknown hash formats", async () => {
    expect(await verifyPassword("plaintext", "plaintext")).toBe(false);
  });
});

describe("tokens", () => {
  it("generates unique 256-bit url-safe tokens", () => {
    const a = generateToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateToken()).not.toBe(a);
  });

  it("hashes deterministically without exposing the token", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).not.toContain("abc");
  });

  it("keys hashes with AUTH_SECRET", () => {
    expect(keyedHash("ip:1.2.3.4")).toHaveLength(64);
    expect(keyedHash("ip:1.2.3.4")).not.toBe(hashToken("ip:1.2.3.4"));
  });

  it("generates strong passwords from an unambiguous alphabet", () => {
    const password = generatePassword();
    expect(password).toHaveLength(24);
    expect(password).toMatch(/^[A-HJ-NP-Za-km-z2-9]+$/);
  });
});

describe("lockout policy", () => {
  it("allows the first failures without a lock", () => {
    for (let n = 0; n < LOCKOUT_FREE_ATTEMPTS; n++) expect(lockoutDurationMs(n)).toBe(0);
  });

  it("doubles the lock for each further failure, capped at an hour", () => {
    expect(lockoutDurationMs(LOCKOUT_FREE_ATTEMPTS)).toBe(60_000);
    expect(lockoutDurationMs(LOCKOUT_FREE_ATTEMPTS + 1)).toBe(120_000);
    expect(lockoutDurationMs(LOCKOUT_FREE_ATTEMPTS + 30)).toBe(3_600_000);
  });
});

describe("sliding session expiry", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("refreshes only past the halfway mark", () => {
    expect(shouldRefreshSession(new Date(now.getTime() + SESSION_TTL_MS), now)).toBe(false);
    expect(shouldRefreshSession(new Date(now.getTime() + SESSION_TTL_MS / 4), now)).toBe(true);
  });
});

describe("safeAdminRedirect", () => {
  it.each([
    ["/admin/products", "/admin/products"],
    ["/admin?tab=1", "/admin?tab=1"],
    ["https://evil.example/admin", "/admin"],
    ["//evil.example", "/admin"],
    ["/admin\\@evil", "/admin"],
    ["/products", "/admin"],
    ["/admin/login", "/admin"],
    [undefined, "/admin"],
  ])("%s → %s", (input, expected) => {
    expect(safeAdminRedirect(input)).toBe(expected);
  });
});

describe("auth schemas", () => {
  it("requires 12+ character passwords that match", () => {
    const base = { token: "x".repeat(43) };
    expect(
      resetPasswordSchema.safeParse({ ...base, password: "short", confirmPassword: "short" })
        .success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        ...base,
        password: "long enough password",
        confirmPassword: "different password!",
      }).success,
    ).toBe(false);
  });

  it("rejects reusing the current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "same password 123",
      newPassword: "same password 123",
      confirmPassword: "same password 123",
    });
    expect(result.success).toBe(false);
  });
});

describe("selfChangeProblem", () => {
  it("stops admins deactivating or demoting themselves, not others", () => {
    expect(selfChangeProblem(1, 1, { role: "admin", active: true })).toBeNull();
    expect(selfChangeProblem(1, 1, { role: "admin", active: false })?.field).toBe("active");
    expect(selfChangeProblem(1, 1, { role: "editor", active: true })?.field).toBe("role");
    expect(selfChangeProblem(1, 2, { role: "editor", active: false })).toBeNull();
  });
});
