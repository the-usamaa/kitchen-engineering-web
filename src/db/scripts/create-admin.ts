/**
 * Creates a dashboard user with a generated strong password, printed once (docs/04:
 * no default or shared credentials). With --reset, sets a new password for an
 * existing user instead and signs them out everywhere.
 *
 *   npm run admin:create -- --email you@example.com --name "Your Name" [--role editor]
 *   npm run admin:create -- --email you@example.com --reset
 */
import { parseArgs } from "node:util";

import { USER_ROLES, type UserRole } from "@/config/constants";
import { closeDb } from "@/db/client";
import { createUser, findUserByEmail, replacePassword } from "@/db/queries/auth";
import { generatePassword } from "@/lib/auth/crypto";
import { hashPassword } from "@/lib/auth/password";
import { emailSchema } from "@/lib/validation/auth";

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: "string" },
      name: { type: "string" },
      role: { type: "string", default: "admin" },
      reset: { type: "boolean", default: false },
    },
  });

  const email = emailSchema.parse(values.email);
  const password = generatePassword();
  const existing = await findUserByEmail(email);

  if (values.reset) {
    if (!existing) throw new Error(`No user with email ${email}`);
    await replacePassword(existing.id, await hashPassword(password));
    console.log(`Password reset for ${existing.email}. All their sessions were revoked.`);
  } else {
    if (existing) throw new Error(`A user with email ${email} already exists (use --reset).`);
    if (!values.name?.trim()) throw new Error("--name is required");
    if (!USER_ROLES.includes(values.role as UserRole)) {
      throw new Error(`--role must be one of: ${USER_ROLES.join(", ")}`);
    }
    const user = await createUser({
      email,
      name: values.name.trim(),
      role: values.role as UserRole,
      passwordHash: await hashPassword(password),
    });
    console.log(`Created ${user.role} ${user.email} (id ${user.id}).`);
  }

  console.log(`\nPassword (shown once, store it in a password manager):\n\n  ${password}\n`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(closeDb);
