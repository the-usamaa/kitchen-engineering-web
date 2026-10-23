import "server-only";

import { headers } from "next/headers";

import { keyedHash } from "./crypto";

/**
 * Proxies in front of the app that append to X-Forwarded-For. Hostinger terminates TLS in
 * front of the Node app and appends the address it saw, so only the right-most entry is
 * trustworthy; everything to its left is whatever the client sent.
 */
const TRUSTED_PROXY_HOPS = 1;

/** The client address the nearest trusted proxy saw, or null when there is none. */
export function clientIpFrom(forwardedFor: string | null, realIp: string | null): string | null {
  const entries = (forwardedFor ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (entries.length >= TRUSTED_PROXY_HOPS) return entries[entries.length - TRUSTED_PROXY_HOPS];
  return realIp?.trim() || null;
}

/** Client IP (hashed) and user agent for rate limits and session records. */
export async function getRequestMeta(): Promise<{
  ipHash: string | null;
  userAgent: string | null;
}> {
  const list = await headers();
  const ip = clientIpFrom(list.get("x-forwarded-for"), list.get("x-real-ip"));
  return {
    ipHash: ip ? keyedHash(`ip:${ip}`) : null,
    userAgent: list.get("user-agent")?.slice(0, 300) ?? null,
  };
}
