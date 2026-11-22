import { z } from "zod";

const booleanFlag = z
  .enum(["true", "false", "1", "0", ""])
  .default("false")
  .transform((value) => value === "true" || value === "1");

/** hPanel stores cleared variables as "": treat that as unset. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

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
    // Outgoing email over SMTP (Hostinger Email: smtp.hostinger.com, 465, a sending mailbox,
    // docs/06). Unset: emails are printed to the server log (development only).
    SMTP_HOST: optional(z.string().min(1)),
    // 465 = TLS from the start; 587 = STARTTLS (required).
    SMTP_PORT: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(1).max(65535).default(465),
    ),
    SMTP_USER: optional(z.string().min(1)),
    SMTP_PASSWORD: optional(z.string().min(1)),
    // Sender, e.g. "Kitchen Engineering <noreply@kitchenengineering.com.pk>" (the SMTP mailbox).
    EMAIL_FROM: optional(z.string().min(3)),
    // Sender of the alert sent to the business, e.g. "Kitchen Engineering Website <noreply@...>".
    // Falls back to EMAIL_FROM. Hostinger only lets a mailbox send as itself or its aliases.
    EMAIL_NOREPLY: optional(z.string().min(3)),
    // Where new-enquiry notifications go; falls back to Settings → Contact → email.
    ENQUIRY_NOTIFY_TO: z.email().optional(),
    // Cloudflare Turnstile on public forms. When the secret is set, every submission must pass it.
    TURNSTILE_SECRET_KEY: optional(z.string().min(10)),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional(z.string().min(10)),
    // Media folder. Required on Hostinger: an absolute path outside the deployed app, e.g.
    // /home/u217069425/ke-media/production (docs/06). Unset: ./.uploads (development).
    MEDIA_DIR: optional(
      z.string().refine((dir) => dir.startsWith("/"), "MEDIA_DIR must be an absolute path"),
    ),
  })
  .refine((env) => !env.SMTP_HOST || (env.SMTP_USER && env.SMTP_PASSWORD && env.EMAIL_FROM), {
    message: "SMTP_HOST needs SMTP_USER, SMTP_PASSWORD and EMAIL_FROM",
    path: ["SMTP_HOST"],
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
