import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RESOURCES, type AdminRecord } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/categories");
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  return (
    <div>
      <h1 className="font-display text-3xl">Categories</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">Room and product categories, ordered for the mega-menu and shop filters.</p>
      <div className="mt-6">
        <ResourceManager resource="categories" config={RESOURCES.categories} rows={rows as unknown as AdminRecord[]} />
      </div>
    </div>
  );
}
