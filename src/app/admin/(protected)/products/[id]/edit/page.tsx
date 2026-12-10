import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isFinite(productId)) notFound();
  const [rows, cats, images] = await Promise.all([
    db.select().from(t.products).where(eq(t.products.id, productId)).limit(1),
    db.select().from(t.categories).orderBy(asc(t.categories.name)),
    db.select().from(t.productImages).where(eq(t.productImages.productId, productId)).orderBy(asc(t.productImages.sortOrder)),
  ]);
  const product = rows[0];
  if (!product) notFound();
  return (
    <div>
      <h1 className="font-display text-3xl">{product.name}</h1>
      <p className="mt-1 text-sm text-graphite">Editing product #{product.id}. Variants and 3D materials are managed through the 3D assets screen and the storefront seed/import process.</p>
      <div className="mt-6">
        <ProductForm product={product} categories={cats.map((c) => ({ id: c.id, name: c.name }))} imageUrls={images.map((i) => i.url)} />
      </div>
    </div>
  );
}
