import { z } from "zod";

const booleanFlag = z
  .enum(["true", "false", "1", "0", ""])
  .default("false")
  .transform((value) => value === "true" || value === "1");

/**
 * The only place process.env is read. Parsed once at import, so a missing or
 * malformed variable fails at boot instead of on the first request that needs it.
 * Names follow docs/06.
 */
const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    // Staging runs a production build but must never be indexed (docs/03).
    NEXT_PUBLIC_NOINDEX: booleanFlag,
    TURSO_DATABASE_URL: z.string().min(1).default("file:./local.db"),
    TURSO_AUTH_TOKEN: z.string().min(1).optional(),
    // Keys IP hashes (HMAC). Rotating it only breaks rate-limit continuity, not logins.
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
    // Resend. Without a key, emails are printed to the server log (development only).
    EMAIL_API_KEY: z.string().min(1).optional(),
    EMAIL_FROM: z.string().min(3).optional(),
  })
  .refine((env) => !env.TURSO_DATABASE_URL.startsWith("libsql://") || env.TURSO_AUTH_TOKEN, {
    message: "TURSO_AUTH_TOKEN is required when TURSO_DATABASE_URL points at Turso (libsql://)",
    path: ["TURSO_AUTH_TOKEN"],
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
