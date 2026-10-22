import { listRelationOptions } from "@/db/queries/options";
import { authorizeApiRequest } from "@/lib/auth/guards";
import { RELATION_KINDS, type RelationKind } from "@/lib/forms/meta";

/** Options for relation pickers: ?kind=products|caseStudies|categories */
export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;

  const kind = new URL(request.url).searchParams.get("kind");
  if (!(RELATION_KINDS as readonly string[]).includes(kind ?? "")) {
    return Response.json({ error: "Unknown kind" }, { status: 400 });
  }
  const options = await listRelationOptions(kind as RelationKind);
  return Response.json({ options }, { headers: { "Cache-Control": "no-store" } });
}
