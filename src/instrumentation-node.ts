import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/config/env";

/**
 * In production the media folder must be MEDIA_DIR, outside the deployed app, and writable:
 * otherwise uploads would vanish at the next deploy or fail one by one, so the server
 * refuses to start and the runtime log says why (docs/06 → Uploads).
 */
export async function checkMediaDir() {
  if (env.NODE_ENV !== "production") return;
  if (!env.MEDIA_DIR) {
    throw new Error("MEDIA_DIR is not set: uploads would be lost at the next deploy (docs/06)");
  }

  const probe = path.join(env.MEDIA_DIR, `.write-check-${process.pid}`);
  try {
    await mkdir(env.MEDIA_DIR, { recursive: true });
    await writeFile(probe, "ok");
    await rm(probe, { force: true });
  } catch (error) {
    throw new Error(`MEDIA_DIR ${env.MEDIA_DIR} is not writable`, { cause: error });
  }
}
