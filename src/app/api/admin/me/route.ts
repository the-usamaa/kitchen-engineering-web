import { authorizeApiRequest } from "@/lib/auth/guards";

/** Returns the signed-in admin user. Also the reference pattern for admin Route Handlers. */
export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if ("response" in auth) return auth.response;
  return Response.json({ user: auth.user }, { headers: { "Cache-Control": "no-store" } });
}
