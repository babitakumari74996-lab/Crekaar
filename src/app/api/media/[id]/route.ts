import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";

export const dynamic = "force-dynamic";

/** Public delivery for media library uploads (images and GLB/GLTF assets). */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assetId = Number(id);
  if (!Number.isFinite(assetId)) return new Response("Not found", { status: 404 });
  const rows = await db.select().from(t.mediaAssets).where(eq(t.mediaAssets.id, assetId)).limit(1);
  const asset = rows[0];
  if (!asset) return new Response("Not found", { status: 404 });
  const fileRows = await db.select().from(t.mediaFiles).where(eq(t.mediaFiles.assetId, assetId)).limit(1);
  const file = fileRows[0];
  if (!file) return new Response("Not found", { status: 404 });
  const buffer = Buffer.from(file.data, "base64");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline; filename="${asset.filename.replace(/"/g, "")}"`,
    },
  });
}
