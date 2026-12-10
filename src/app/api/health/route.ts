import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Check if demo mode is enabled (no database required)
    if (process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA === "true") {
      return Response.json({ ok: true, mode: "demo" });
    }
    
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, mode: "database" });
  } catch {
    // If database fails but demo mode is enabled, still return ok
    if (process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA === "true") {
      return Response.json({ ok: true, mode: "demo" });
    }
    return Response.json({ ok: false }, { status: 500 });
  }
}
