import "server-only";

import bcrypt from "bcryptjs";

/**
 * argon2id via @node-rs/argon2 (prebuilt native binary). If the binary cannot load on
 * the host, new hashes fall back to bcrypt cost 12 (docs/01). Verification dispatches
 * on the hash prefix, so hashes of either kind keep working whichever is active.
 */

type Argon2 = typeof import("@node-rs/argon2");

const BCRYPT_COST = 12;
// OWASP-recommended argon2id baseline: 19 MiB memory, 2 iterations, 1 lane.
const ARGON2_OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

let argon2Promise: Promise<Argon2 | null> | undefined;

function loadArgon2(): Promise<Argon2 | null> {
  argon2Promise ??= import("@node-rs/argon2").catch((error: unknown) => {
    console.error("argon2 unavailable, falling back to bcrypt", error);
    return null;
  });
  return argon2Promise;
}

export async function hashPassword(password: string): Promise<string> {
  const argon2 = await loadArgon2();
  if (argon2) return argon2.hash(password, ARGON2_OPTIONS);
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (hash.startsWith("$argon2")) {
    const argon2 = await loadArgon2();
    if (!argon2) throw new Error("argon2 hash found but argon2 is unavailable on this host");
    return argon2.verify(hash, password);
  }
  if (hash.startsWith("$2")) return bcrypt.compare(password, hash);
  return false;
}

/** True when a successful login should upgrade the stored hash (e.g. bcrypt → argon2id). */
export async function needsRehash(hash: string): Promise<boolean> {
  return (await loadArgon2()) !== null && !hash.startsWith("$argon2id$");
}

let dummyHash: Promise<string> | undefined;

/**
 * Spends the same time as a real check when the email is unknown, so response timing
 * does not reveal which accounts exist.
 */
export async function burnPasswordCheck(password: string): Promise<void> {
  dummyHash ??= hashPassword("not-a-real-password-just-for-timing");
  await verifyPassword(await dummyHash, password);
}
