import { NextRequest } from "next/server";
import { searchProducts } from "@/lib/queries";
import { isDemoMode } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  try {
    const includeDemo = await isDemoMode();
    const items = await searchProducts(q.slice(0, 80), includeDemo, 8);
    return Response.json({ ok: true, items });
  } catch {
    return Response.json({ ok: false, error: { code: "SEARCH_UNAVAILABLE", message: "Search is unavailable right now." } }, { status: 500 });
  }
}
