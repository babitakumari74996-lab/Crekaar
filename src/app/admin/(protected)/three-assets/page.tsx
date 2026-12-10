import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { products } from "@/db/schema";
import { ThreeAssetsManager } from "@/components/admin/resource-manager";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminThreeAssetsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/three-assets");
  const rows = await db.select().from(products).orderBy(asc(products.name));
  return (
    <div>
      <h1 className="font-display text-3xl">3D assets</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">
        Attach a GLB/GLTF model, poster and mobile variant per product. Models are lazy-loaded and only requested when a customer
        opens the 3D view. Without a verified model the viewer falls back to a clearly labelled DEMO proxy.
      </p>
      <div className="mt-6">
        <ThreeAssetsManager
          products={rows.map((p) => ({
            id: p.id,
            name: p.name,
            isDemo: p.isDemo,
            model3dUrl: p.model3dUrl,
            model3dPosterUrl: p.model3dPosterUrl,
            model3dMobileUrl: p.model3dMobileUrl,
            model3dFormat: p.model3dFormat,
            model3dPolyCount: p.model3dPolyCount,
            is3dEnabled: p.is3dEnabled,
          }))}
        />
      </div>
    </div>
  );
}
