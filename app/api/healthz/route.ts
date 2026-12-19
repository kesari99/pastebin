import { connection } from "next/server";
import { query } from "@/lib/db";

// Reports healthy only when the database is reachable.
export async function GET() {
  // Always run at request time; never prerender this response at build.
  await connection();
  try {
    await query("SELECT 1");
    return Response.json({ ok: true });
  } catch (err) {
    console.error("healthz: database check failed", err);
    return Response.json({ ok: false }, { status: 503 });
  }
}
