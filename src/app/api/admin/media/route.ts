import { revalidateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { recordAudit } from "@/db/queries/audit";
import { listMedia } from "@/db/queries/media";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { UploadError } from "@/lib/media/process";
import { MAX_DOCUMENT_BYTES } from "@/lib/media/rules";
import { toMediaItem, uploadMedia } from "@/lib/media/service";

const noStore = { "Cache-Control": "no-store" };

/** Picker listing: ?q=&type=image|document&page= */
export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  const result = await listMedia({
    q: params.get("q")?.slice(0, 100) || undefined,
    type: type === "image" || type === "document" ? type : undefined,
    page: Number(params.get("page")) || 1,
  });
  return Response.json({ ...result, items: result.items.map(toMediaItem) }, { headers: noStore });
}

/** Multipart upload: field "file", optional "altText". */
export async function POST(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  // Cheap early reject before buffering; the exact per-type limits are enforced in processUpload.
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_DOCUMENT_BYTES + 1024 * 1024) {
    return Response.json({ error: "File is too large." }, { status: 413 });
  }

  let file: File | null = null;
  let altText: string | null = null;
  try {
    const form = await request.formData();
    const value = form.get("file");
    file = value instanceof File ? value : null;
    const alt = form.get("altText");
    altText = typeof alt === "string" ? alt.slice(0, 300) : null;
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!file || file.size === 0) return Response.json({ error: "Choose a file." }, { status: 400 });

  try {
    const row = await uploadMedia(
      Buffer.from(await file.arrayBuffer()),
      file.name,
      auth.user.id,
      altText,
    );
    revalidateTag(CACHE_TAGS.media, { expire: 0 });
    await recordAudit({
      userId: auth.user.id,
      action: "create",
      entity: "media",
      entityId: row.id,
    });
    return Response.json({ item: toMediaItem(row) }, { status: 201, headers: noStore });
  } catch (error) {
    if (error instanceof UploadError) {
      return Response.json({ error: error.message }, { status: 422 });
    }
    console.error("Media upload failed", error);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
