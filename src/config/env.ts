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
    // mysql://user:password@host:3306/database (MariaDB on Hostinger, see docs/06).
    DATABASE_URL: z.url({ protocol: /^mysql$/, error: "DATABASE_URL must be a mysql:// URL" }),
    // Max open connections per app process; Hostinger limits connections per DB user.
    DATABASE_POOL_SIZE: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(1).max(50).default(5),
    ),
    // Keys IP hashes (HMAC). Rotating it only breaks rate-limit continuity, not logins.
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
    // Bearer token for /api/cron/* (scheduled publishing, cleanup). Unset: those routes 404.
    CRON_SECRET: z.string().min(32, "CRON_SECRET must be at least 32 characters").optional(),
    // Resend. Without a key, emails are printed to the server log (development only).
    EMAIL_API_KEY: z.string().min(1).optional(),
    EMAIL_FROM: z.string().min(3).optional(),
    // Where new-enquiry notifications go; falls back to Settings → Contact → email.
    ENQUIRY_NOTIFY_TO: z.email().optional(),
    // Uploads: "local" writes to ./.uploads (development only); "r2" uses Cloudflare R2.
    MEDIA_STORAGE: z.enum(["local", "r2"]).default("local"),
    R2_ACCOUNT_ID: z.string().min(1).optional(),
    R2_ACCESS_KEY_ID: z.string().min(1).optional(),
    R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    R2_BUCKET: z.string().min(1).optional(),
    // Public base URL of the bucket (custom domain or r2.dev), no trailing slash.
    R2_PUBLIC_URL: z.url({ protocol: /^https$/ }).optional(),
  })
  .refine(
    (env) =>
      env.MEDIA_STORAGE !== "r2" ||
      (env.R2_ACCOUNT_ID &&
        env.R2_ACCESS_KEY_ID &&
        env.R2_SECRET_ACCESS_KEY &&
        env.R2_BUCKET &&
        env.R2_PUBLIC_URL),
    { message: "MEDIA_STORAGE=r2 needs all R2_* variables", path: ["MEDIA_STORAGE"] },
  );

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
