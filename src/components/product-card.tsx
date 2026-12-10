"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { Badge, Button, ButtonLink, Price } from "@/components/ui";
import type { ProductCardData } from "@/lib/queries";
import { useCart } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function ProductCard({ product, index = 0 }: { product: ProductCardData; index?: number }) {
  const addLine = useCart((s) => s.addLine);
  const [quickView, setQuickView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const primary = product.images[0]?.url;
  const secondary = product.images[1]?.url;
  const isWished = false; // Wishlist not yet implemented in client store
  const firstVariant = product.variants.find((v) => v.stockQuantity === null || v.stockQuantity > 0) ?? product.variants[0];
  const unitPrice = Number(firstVariant?.price ?? product.price ?? 0);
  const stock = firstVariant ? firstVariant.stockQuantity : product.stockQuantity;
  const canBuy = !product.pricingOnRequest && product.price !== null && (stock === null || stock > 0);

  function addToCart() {
    if (product.pricingOnRequest || product.price === null) {
      window.location.href = `/custom-designs?type=${product.productType ?? "other"}&product=${product.slug}`;
      return;
    }
    const result = addLine({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.images[0]?.url ?? null,
      unitPrice,
      variantId: firstVariant?.id ?? null,
      variantName: firstVariant?.name ?? null,
      quantity: 1,
      stock,
      pricingOnRequest: product.pricingOnRequest,
      isDemo: product.isDemo,
    });
    toast(result.message, result.ok ? "success" : "error");
  }

  return (
    <article
      className="group relative flex flex-col"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="relative overflow-hidden bg-stone-soft">
        <Link href={`/product/${product.slug}`} className="card-media block aspect-[4/5] w-full" aria-label={product.name}>
          {primary ? (
            <img
              src={primary}
              alt={product.images[0]?.alt || product.name}
              width={800}
              height={1000}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect fill='%23E5E5E5' width='400' height='500'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='14'%3EImage unavailable%3C/text%3E%3C/svg%3E";
              }}
              className={cn("h-full w-full object-cover", secondary && "transition-opacity duration-500 group-hover:opacity-0")}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.2em] text-graphite/50">
              Image awaiting upload
            </div>
          )}
          {secondary ? (
            <img
              src={secondary}
              alt={product.images[1]?.alt || `${product.name} alternate view`}
              width={800}
              height={1000}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
          {product.isBestseller ? <Badge tone="brass">Bestseller</Badge> : null}
          {product.stockStatus === "made_to_order" ? <Badge>Made to order</Badge> : null}
        </div>

        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setQuickView(true)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-11 w-11 items-center justify-center border border-ink/10 bg-paper/90 text-[0.6rem] font-semibold uppercase tracking-[0.08em] backdrop-blur transition hover:bg-paper"
          >
            View
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-[0.6rem] text-graphite/60">{product.categoryName ?? "Crekaar"}</p>
            <h3 className="mt-1 font-display text-[1.18rem] leading-snug">
              <Link href={`/product/${product.slug}`} className="link-underline">
                {product.name}
              </Link>
            </h3>
          </div>
          <Price price={product.price} compareAt={product.compareAtPrice} pricingOnRequest={product.pricingOnRequest} size="sm" className="shrink-0 pt-3" />
        </div>
        {product.variants.length > 1 ? (
          <div className="mt-2 flex items-center gap-1.5" aria-label="Available finishes">
            {product.variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3 w-3 rounded-full border border-ink/20"
                style={{ backgroundColor: colourHex(v.name) }}
              />
            ))}
            <span className="text-[0.68rem] text-graphite/60">{product.variants.length} finishes</span>
          </div>
        ) : null}
        <div className="mt-3 flex items-center gap-2">
          {canBuy ? (
            <Button size="sm" variant="secondary" onClick={addToCart} className="flex-1">
              Add to cart
            </Button>
          ) : (
            <ButtonLink
              href={`/custom-designs?type=${product.productType ?? "other"}&product=${product.slug}`}
              size="sm"
              variant="secondary"
              className="flex-1"
            >
              Request a quote
            </ButtonLink>
          )}
          <ButtonLink href={`/product/${product.slug}`} size="sm" variant="primary" className="flex-1">
            View
          </ButtonLink>
        </div>
      </div>

      {quickView ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
          <div className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto bg-ivory p-5 sm:p-8">
            <button
              type="button"
              onClick={() => setQuickView(false)}
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center border border-ink/15 bg-paper text-lg"
              aria-label="Close quick view"
            >
              ×
            </button>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                {product.images.length ? (
                  <img
                    src={product.images[activeIndex]?.url ?? product.images[0].url}
                    alt={product.images[activeIndex]?.alt ?? product.name}
                    width={800}
                    height={1000}
                    className="aspect-[4/5] w-full object-cover"
                  />
                ) : null}
                <div className="flex gap-2">
                  {product.images.map((img, i) => (
                    <button key={img.url + i} type="button" onClick={() => setActiveIndex(i)} className={cn("h-14 w-12 border", i === activeIndex ? "border-ink" : "border-transparent")}>
                      <img src={img.url} alt={img.alt} width={80} height={100} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col">
                <p className="eyebrow text-brass-deep">{product.categoryName}</p>
                <h3 className="mt-2 text-3xl">{product.name}</h3>
                <div className="mt-3">
                  <Price price={product.price} compareAt={product.compareAtPrice} pricingOnRequest={product.pricingOnRequest} size="lg" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-graphite">{product.shortDescription}</p>
                {product.isDemo ? <p className="mt-3 text-xs text-clay">DEMO catalogue entry. Price and availability are placeholders.</p> : null}
                <div className="mt-6 space-y-2">
                  {canBuy ? (
                    <Button onClick={() => { addToCart(); setQuickView(false); }} className="w-full">
                      Add to cart
                    </Button>
                  ) : (
                    <ButtonLink href={`/custom-designs?type=${product.productType ?? "other"}&product=${product.slug}`} className="w-full">
                      Request a quote
                    </ButtonLink>
                  )}
                  <ButtonLink href={`/product/${product.slug}`} variant="secondary" className="w-full">
                    Full product details
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

const COLOUR_MAP: Record<string, string> = {
  sand: "#C9B79A", olive: "#6E7355", stone: "#B8AFA2", clay: "#A9745B", ivory: "#EDE6DA",
  oat: "#CFC2AC", "natural oak": "#B08A5A", "smoked oak": "#7A5A3C", "warm oak": "#B08A5A",
  "fumed oak": "#5E4630", teak: "#8B5E3C", ink: "#2A2A26", sage: "#77806B",
};

function colourHex(name: string) {
  return COLOUR_MAP[name.toLowerCase()] ?? "#C9B79A";
}
