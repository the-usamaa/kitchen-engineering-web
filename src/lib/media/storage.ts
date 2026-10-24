import "server-only";

import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/config/env";

/**
 * Media files live in one folder on disk, served by /media/[...key]. On Hostinger that is
 * MEDIA_DIR, an absolute path outside the deployed app (each deploy replaces the app's own
 * folder, docs/06); in development it defaults to ./.uploads.
 */

// A runtime folder, not part of the build: tell the bundler not to trace it.
export const MEDIA_ROOT = path.resolve(
  /* turbopackIgnore: true */ env.MEDIA_DIR ?? path.join(process.cwd(), ".uploads"),
);
export const MEDIA_URL_PREFIX = "/media";

export function publicMediaUrl(key: string): string {
  return `${MEDIA_URL_PREFIX}/${key}`;
}

export function localPath(key: string): string {
  const resolved = path.resolve(MEDIA_ROOT, key);
  // Keys come from our own generator, but never let one escape the media folder.
  if (!resolved.startsWith(MEDIA_ROOT + path.sep)) throw new Error("Invalid storage key");
  return resolved;
}

export async function putObject(key: string, body: Buffer): Promise<void> {
  const file = localPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

export async function deleteObject(key: string): Promise<void> {
  await rm(localPath(key), { force: true });
}
