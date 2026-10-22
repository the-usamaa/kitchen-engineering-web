import { getMedia } from "@/db/queries/media";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";

export async function GET(request: Request, { params }: RouteContext<"/api/admin/media/[id]">) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await getMedia(id) : undefined;
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ item: toMediaItem(row) }, { headers: { "Cache-Control": "no-store" } });
}
