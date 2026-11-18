import { readFile } from "node:fs/promises";

import { connection } from "next/server";

import { VARIANT_WIDTHS } from "@/lib/media/rules";
import { localPath } from "@/lib/media/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

/** Serves the media folder (MEDIA_DIR on Hostinger, ./.uploads in development). */
export async function GET(_request: Request, { params }: RouteContext<"/media/[...key]">) {
  await connection();

  const key = (await params).key.join("/");
  const type = TYPES[key.split(".").pop() ?? ""];
  if (!type) return new Response("Not found", { status: 404 });

  const found = await readFirst(candidates(key));
  if (!found) return new Response("Not found", { status: 404 });
  const body = found.body;
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": TYPES[found.key.split(".").pop() ?? ""] ?? type,
      "Cache-Control": "public, max-age=31536000, immutable",
      // Files are never rendered as pages; PDFs open in the viewer, nothing else executes.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const VARIANT = /^(.+)-(\d+)\.webp$/;
const ORIGINALS = ["jpg", "png", "webp", "avif"];

/**
 * The file asked for, then (for a WebP size that was never made because the original is
 * smaller) the next size up, then the original. Lets the image loader ask for any width.
 */
function candidates(key: string): string[] {
  const m = VARIANT.exec(key);
  if (!m) return [key];
  const larger = VARIANT_WIDTHS.filter((w) => w > Number(m[2])).map((w) => `${m[1]}-${w}.webp`);
  return [key, ...larger, ...ORIGINALS.map((ext) => `${m[1]}.${ext}`)];
}

async function readFirst(keys: string[]): Promise<{ key: string; body: Buffer } | null> {
  for (const k of keys) {
    try {
      return { key: k, body: await readFile(localPath(k)) };
    } catch {
      /* try the next one */
    }
  }
  return null;
}
