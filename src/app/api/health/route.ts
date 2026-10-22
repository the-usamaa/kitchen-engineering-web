import { connection } from "next/server";

import { checkDatabase } from "@/db/queries/health";

export async function GET() {
  // Opt out of prerendering: the point of this route is a live check at request time.
  await connection();

  const database = await checkDatabase();
  return Response.json(
    { ok: database, database: database ? "up" : "down" },
    { status: database ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
