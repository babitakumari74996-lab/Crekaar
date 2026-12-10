import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/products/new");
  const cats = await db.select().from(categories).orderBy(asc(categories.name));
  return (
    <div>
      <h1 className="font-display text-3xl">New product</h1>
      <p className="mt-2 text-sm text-graphite">New products are created as live records (not demo). Tick Published when the images and detail are ready.</p>
      <div className="mt-6">
        <ProductForm categories={cats.map((c) => ({ id: c.id, name: c.name }))} />
      </div>
    </div>
  );
}
