import { desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { MediaManager } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/media");
  const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
  return (
    <div>
      <h1 className="font-display text-3xl">Media library</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">
        Upload photography and 3D assets. Files are stored in the database and served from <code>/api/media/&lt;id&gt;</code>.
        Enquiry images are kept private and are never routable from here.
      </p>
      <div className="mt-6">
        <MediaManager assets={rows.map((r) => ({ id: r.id, url: r.url, filename: r.filename, mimeType: r.mimeType, size: r.size, alt: r.alt }))} />
      </div>
    </div>
  );
}
