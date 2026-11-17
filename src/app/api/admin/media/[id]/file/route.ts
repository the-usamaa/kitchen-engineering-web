import { revalidateTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { recordAudit } from "@/db/queries/audit";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { UploadError } from "@/lib/media/process";
import { replaceMedia, toMediaItem } from "@/lib/media/service";

/** Replaces the file behind an existing media id (multipart field "file"). */
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/admin/media/[id]/file">,
) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const id = Number((await params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Not found" }, { status: 404 });

  let file: File | null = null;
  try {
    const value = (await request.formData()).get("file");
    file = value instanceof File ? value : null;
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!file || file.size === 0) return Response.json({ error: "Choose a file." }, { status: 400 });

  try {
    const row = await replaceMedia(id, Buffer.from(await file.arrayBuffer()), file.name);
    revalidateTag(CACHE_TAGS.media, { expire: 0 });
    await recordAudit({
      userId: auth.user.id,
      action: "update",
      entity: "media",
      entityId: id,
      diff: { file: "replaced" },
    });
    return Response.json({ item: toMediaItem(row) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof UploadError)
      return Response.json({ error: error.message }, { status: 422 });
    console.error("Media replace failed", error);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
