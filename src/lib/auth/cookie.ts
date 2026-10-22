import { SESSION_TTL_MS } from "./policy";

const isProduction = process.env.NODE_ENV === "production";

/**
 * `__Host-` prefix in production: the browser then requires Secure, Path=/ and no
 * Domain, so a sibling subdomain cannot plant or read the cookie.
 */
export const SESSION_COOKIE = isProduction ? "__Host-ke_session" : "ke_session";

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_TTL_MS / 1000,
} as const;
