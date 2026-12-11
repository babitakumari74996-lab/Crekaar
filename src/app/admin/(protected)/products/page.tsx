import Link from "next/link";
import { asc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { productRowAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = q?.trim();
  const rows = await db
    .select({ product: t.products, categoryName: t.categories.name })
    .from(t.products)
    .leftJoin(t.categories, eq(t.categories.id, t.products.categoryId))
    .where(term ? or(ilike(t.products.name, `%${term}%`), ilike(t.products.sku, `%${term}%`)) : undefined)
    .orderBy(asc(t.products.name));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Products</h1>
          <p className="mt-1 text-sm text-graphite">{rows.length} records · demo products are flagged and purgeable from Settings.</p>
        </div>
        <Link href="/admin/products/new" className="border border-ink px-4 py-2.5 text-xs uppercase tracking-[0.12em]">New product</Link>
      </div>
      <form method="get" action="/admin/products" className="mt-4 flex max-w-md gap-2">
        <label htmlFor="product-search" className="sr-only">Search products</label>
        <input id="product-search" name="q" defaultValue={term ?? ""} placeholder="Search name or SKU" className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm" />
        <button type="submit" className="min-h-11 border border-ink bg-ink px-4 text-xs uppercase tracking-[0.1em] text-ivory">Search</button>
      </form>

      <div className="mt-5 overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="bg-stone-soft/60 text-[0.62rem] uppercase tracking-[0.12em] text-graphite">
            <tr>
              <th className="px-3 py-2">Name</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Price</th>
              <th className="px-3 py-2">Stock</th><th className="px-3 py-2">Published</th><th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10 bg-paper">
            {rows.map(({ product, categoryName }) => (
              <tr key={product.id}>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/products/${product.id}/edit`} className="font-medium underline">{product.name}</Link>
                    {product.isDemo ? <Badge tone="clay" className="ml-2">DEMO</Badge> : null}
                  </div>
                  <span className="text-[0.65rem] text-graphite/60">{product.sku ?? "no SKU"} · /{product.slug}</span>
                </td>
                <td className="px-3 py-2 text-xs">{categoryName ?? "—"}</td>
                <td className="px-3 py-2 text-xs">{product.pricingOnRequest ? "On request" : formatINR(product.price)}</td>
                <td className="px-3 py-2 text-xs">{product.stockQuantity ?? "—"}<span className="block text-graphite/60">{product.stockStatus}</span></td>
                <td className="px-3 py-2 text-xs">{product.isPublished ? "Yes" : "No"}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap items-center justify-end gap-2 text-[0.62rem] uppercase tracking-[0.08em]">
                    <Link href={`/admin/products/${product.id}/edit`} className="underline">Edit</Link>
                    <form action={productRowAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <input type="hidden" name="action" value="toggle" />
                      <button type="submit" className="underline">{product.isPublished ? "Unpublish" : "Publish"}</button>
                    </form>
                    <form action={productRowAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <input type="hidden" name="action" value="duplicate" />
                      <button type="submit" className="underline">Duplicate</button>
                    </form>
                    <form action={productRowAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <input type="hidden" name="action" value="delete" />
                      <button type="submit" className="text-clay underline">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? <tr><td colSpan={6} className="px-3 py-8 text-center text-graphite">No products match.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
