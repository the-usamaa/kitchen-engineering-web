import { readFile } from "node:fs/promises";

import { connection } from "next/server";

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

  try {
    const body = await readFile(localPath(key));
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        // Files are never rendered as pages; PDFs open in the viewer, nothing else executes.
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
