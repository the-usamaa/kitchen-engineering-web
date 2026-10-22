import "server-only";

import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { AwsClient } from "aws4fetch";

import { env } from "@/config/env";

/**
 * Object storage behind one interface. R2 in production (Hostinger redeploys wipe local
 * disk, docs/06); a local folder in development, served by /media-local/[...key].
 */

const LOCAL_ROOT = path.join(process.cwd(), ".uploads");
// Keys are random and never reused (a replace writes a new key), so cache forever.
const CACHE_CONTROL = "public, max-age=31536000, immutable";

export function publicMediaUrl(key: string): string {
  return env.MEDIA_STORAGE === "r2" ? `${env.R2_PUBLIC_URL}/${key}` : `/media-local/${key}`;
}

let r2: AwsClient | undefined;
function r2Client(): AwsClient {
  r2 ??= new AwsClient({
    accessKeyId: env.R2_ACCESS_KEY_ID!,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "auto",
  });
  return r2;
}

const r2ObjectUrl = (key: string) =>
  `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET}/${key}`;

export function localPath(key: string): string {
  const resolved = path.resolve(LOCAL_ROOT, key);
  // Keys come from our own generator, but never let one escape the uploads folder.
  if (!resolved.startsWith(LOCAL_ROOT + path.sep)) throw new Error("Invalid storage key");
  return resolved;
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
  if (env.MEDIA_STORAGE === "r2") {
    const response = await r2Client().fetch(r2ObjectUrl(key), {
      method: "PUT",
      body: new Uint8Array(body),
      headers: { "Content-Type": contentType, "Cache-Control": CACHE_CONTROL },
    });
    if (!response.ok) throw new Error(`R2 upload failed (${response.status})`);
    return;
  }
  const file = localPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

export async function deleteObject(key: string): Promise<void> {
  if (env.MEDIA_STORAGE === "r2") {
    const response = await r2Client().fetch(r2ObjectUrl(key), { method: "DELETE" });
    if (!response.ok && response.status !== 404) {
      throw new Error(`R2 delete failed (${response.status})`);
    }
    return;
  }
  await rm(localPath(key), { force: true });
}
