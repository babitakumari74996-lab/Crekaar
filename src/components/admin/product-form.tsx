"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { saveProductAction } from "@/app/actions/admin";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";

type ProductData = {
  id?: number;
  name?: string;
  slug?: string;
  categoryId?: number | null;
  roomType?: string | null;
  productType?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price?: string | null;
  compareAtPrice?: string | null;
  pricingOnRequest?: boolean;
  sku?: string | null;
  stockQuantity?: number | null;
  stockStatus?: string;
  material?: string | null;
  colour?: string | null;
  finish?: string | null;
  dimensions?: string | null;
  weight?: string | null;
  careInstructions?: string | null;
  deliveryInfo?: string | null;
  warrantyInfo?: string | null;
  isCustomisable?: boolean;
  isPublished?: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  model3dUrl?: string | null;
  model3dPosterUrl?: string | null;
  model3dMobileUrl?: string | null;
  model3dFormat?: string | null;
  model3dPolyCount?: number | null;
  is3dEnabled?: boolean;
  isDemo?: boolean;
};

export function ProductForm({
  product,
  categories,
  imageUrls = [],
}: {
  product?: ProductData;
  categories: { id: number; name: string }[];
  imageUrls?: string[];
}) {
  const [state, action, pending] = useActionState(saveProductAction, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.ok && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={action} className="space-y-8" noValidate>
      {product?.id ? <input type="hidden" name="id" value={product.id} /> : null}
      {product?.isDemo ? <p className="border border-clay/30 bg-clay/5 p-2 text-xs text-clay">DEMO product — replace or delete before launch.</p> : null}

      <section className="grid gap-4 border border-ink/10 bg-paper p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg sm:col-span-2">Basics</h2>
        <Field label="Name" htmlFor="p-name" required><Input id="p-name" name="name" defaultValue={product?.name ?? ""} required /></Field>
        <Field label="Slug" htmlFor="p-slug" hint="Unique, URL-safe"><Input id="p-slug" name="slug" defaultValue={product?.slug ?? ""} /></Field>
        <Field label="Category" htmlFor="p-category">
          <Select id="p-category" name="categoryId" defaultValue={product?.categoryId != null ? String(product.categoryId) : ""}>
            <option value="">Unassigned</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Room type" htmlFor="p-room"><Input id="p-room" name="roomType" defaultValue={product?.roomType ?? ""} placeholder="living-room" /></Field>
        <Field label="Product type" htmlFor="p-type"><Input id="p-type" name="productType" defaultValue={product?.productType ?? ""} placeholder="sofa" /></Field>
        <Field label="SKU" htmlFor="p-sku"><Input id="p-sku" name="sku" defaultValue={product?.sku ?? ""} /></Field>
        <Field label="Short description" htmlFor="p-short" className="sm:col-span-2"><Textarea id="p-short" name="shortDescription" rows={2} defaultValue={product?.shortDescription ?? ""} /></Field>
        <Field label="Description" htmlFor="p-description" className="sm:col-span-2"><Textarea id="p-description" name="description" rows={6} defaultValue={product?.description ?? ""} /></Field>
      </section>

      <section className="grid gap-4 border border-ink/10 bg-paper p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg sm:col-span-2">Pricing &amp; stock</h2>
        <Field label="Price (₹)" htmlFor="p-price" hint="Leave blank only if Pricing on request is ticked">
          <Input id="p-price" name="price" type="number" min={0} step="0.01" defaultValue={product?.price ?? ""} />
        </Field>
        <Field label="Compare-at price (₹)" htmlFor="p-compare"><Input id="p-compare" name="compareAtPrice" type="number" min={0} defaultValue={product?.compareAtPrice ?? ""} /></Field>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite">
          <input type="checkbox" name="pricingOnRequest" defaultChecked={product?.pricingOnRequest} className="h-4 w-4 accent-[var(--color-brass-deep)]" />
          Pricing on request — no fabricated price
        </label>
        <Field label="Stock status" htmlFor="p-stock-status">
          <Select id="p-stock-status" name="stockStatus" defaultValue={product?.stockStatus ?? "unknown"}>
            <option value="unknown">Not configured</option>
            <option value="in_stock">In stock</option>
            <option value="made_to_order">Made to order</option>
            <option value="out_of_stock">Out of stock</option>
          </Select>
        </Field>
        <Field label="Stock quantity" htmlFor="p-stock"><Input id="p-stock" name="stockQuantity" type="number" min={0} defaultValue={product?.stockQuantity ?? ""} /></Field>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite"><input type="checkbox" name="isCustomisable" defaultChecked={product?.isCustomisable} className="h-4 w-4 accent-[var(--color-brass-deep)]" />Customisable / made to measure</label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite"><input type="checkbox" name="isPublished" defaultChecked={product?.isPublished ?? false} className="h-4 w-4 accent-[var(--color-brass-deep)]" />Published</label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured} className="h-4 w-4 accent-[var(--color-brass-deep)]" />Featured</label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite"><input type="checkbox" name="isBestseller" defaultChecked={product?.isBestseller} className="h-4 w-4 accent-[var(--color-brass-deep)]" />Bestseller</label>
      </section>

      <section className="grid gap-4 border border-ink/10 bg-paper p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg sm:col-span-2">Detail</h2>
        <Field label="Material" htmlFor="p-material"><Input id="p-material" name="material" defaultValue={product?.material ?? ""} /></Field>
        <Field label="Colour" htmlFor="p-colour"><Input id="p-colour" name="colour" defaultValue={product?.colour ?? ""} /></Field>
        <Field label="Finish" htmlFor="p-finish"><Input id="p-finish" name="finish" defaultValue={product?.finish ?? ""} /></Field>
        <Field label="Dimensions" htmlFor="p-dims"><Input id="p-dims" name="dimensions" defaultValue={product?.dimensions ?? ""} placeholder="W 2260 × D 940 × H 780 mm" /></Field>
        <Field label="Weight" htmlFor="p-weight"><Input id="p-weight" name="weight" defaultValue={product?.weight ?? ""} /></Field>
        <Field label="Care instructions" htmlFor="p-care"><Textarea id="p-care" name="careInstructions" rows={2} defaultValue={product?.careInstructions ?? ""} /></Field>
        <Field label="Delivery & installation" htmlFor="p-delivery" hint="Leave blank to show AWAITING CONFIGURATION publicly">
          <Textarea id="p-delivery" name="deliveryInfo" rows={2} defaultValue={product?.deliveryInfo ?? ""} />
        </Field>
        <Field label="Warranty" htmlFor="p-warranty" hint="Never publish unverified coverage"><Textarea id="p-warranty" name="warrantyInfo" rows={2} defaultValue={product?.warrantyInfo ?? ""} /></Field>
      </section>

      <section className="grid gap-4 border border-ink/10 bg-paper p-4">
        <h2 className="font-display text-lg">Images</h2>
        <Field label="Image URLs" htmlFor="p-images" hint="One URL per line. First image is primary. At least one image is required to publish.">
          <Textarea id="p-images" name="images" rows={5} defaultValue={imageUrls.join("\n")} />
        </Field>
      </section>

      <section className="grid gap-4 border border-ink/10 bg-paper p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg sm:col-span-2">3D &amp; SEO</h2>
        <Field label="3D model URL" htmlFor="p-model"><Input id="p-model" name="model3dUrl" defaultValue={product?.model3dUrl ?? ""} /></Field>
        <Field label="3D poster URL" htmlFor="p-model-poster"><Input id="p-model-poster" name="model3dPosterUrl" defaultValue={product?.model3dPosterUrl ?? ""} /></Field>
        <Field label="3D mobile URL" htmlFor="p-model-mobile"><Input id="p-model-mobile" name="model3dMobileUrl" defaultValue={product?.model3dMobileUrl ?? ""} /></Field>
        <Field label="3D format" htmlFor="p-model-format"><Input id="p-model-format" name="model3dFormat" defaultValue={product?.model3dFormat ?? ""} /></Field>
        <Field label="Poly count" htmlFor="p-poly"><Input id="p-poly" name="model3dPolyCount" type="number" defaultValue={product?.model3dPolyCount ?? ""} /></Field>
        <label className="flex min-h-11 items-center gap-2 text-sm text-graphite"><input type="checkbox" name="is3dEnabled" defaultChecked={product?.is3dEnabled} className="h-4 w-4 accent-[var(--color-brass-deep)]" />Enable 3D viewer</label>
        <Field label="SEO title" htmlFor="p-seo-title"><Input id="p-seo-title" name="seoTitle" defaultValue={product?.seoTitle ?? ""} /></Field>
        <Field label="SEO description" htmlFor="p-seo-desc" className="sm:col-span-2"><Textarea id="p-seo-desc" name="seoDescription" rows={2} defaultValue={product?.seoDescription ?? ""} /></Field>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Saving…" : "Save product"}</Button>
        {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
      </div>
    </form>
  );
}
