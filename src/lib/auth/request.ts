import "server-only";

import { headers } from "next/headers";

import { keyedHash } from "./crypto";

/**
 * Client IP as reported by the hosting proxy. Hostinger terminates TLS in front of the
 * Node app and appends the real address to X-Forwarded-For; the left-most entry is the client.
 */
export async function getRequestMeta(): Promise<{
  ipHash: string | null;
  userAgent: string | null;
}> {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || list.get("x-real-ip") || null;
  return {
    ipHash: ip ? keyedHash(`ip:${ip}`) : null,
    userAgent: list.get("user-agent")?.slice(0, 300) ?? null,
  };
}
