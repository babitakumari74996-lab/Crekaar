import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Private enquiry attachments: admin/manager/staff only, never publicly listable. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return new Response("Forbidden", { status: 403 });
  const { id } = await params;
  const imageId = Number(id);
  if (!Number.isFinite(imageId)) return new Response("Not found", { status: 404 });
  const rows = await db.select().from(t.customEnquiryImages).where(eq(t.customEnquiryImages.id, imageId)).limit(1);
  const image = rows[0];
  if (!image) return new Response("Not found", { status: 404 });
  const buffer = Buffer.from(image.data, "base64");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": image.mimeType,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "private, no-store",
      "Content-Disposition": `inline; filename="${image.filename.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
