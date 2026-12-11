"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Button, ButtonLink, Price } from "@/components/ui";
import type { ProductDetail } from "@/lib/queries";
import { useCart } from "@/lib/store";
import { toast, WHATSAPP_MESSAGES } from "@/lib/toast";
import { cn, whatsappHref } from "@/lib/utils";

type Props = {
  product: ProductDetail;
  images: { url: string; alt: string }[];
  demoMode: boolean;
  whatsappNumber: string;
};

const COLOUR_MAP: Record<string, string> = {
  sand: "#C9B79A", olive: "#6E7355", stone: "#B8AFA2", clay: "#A9745B", ivory: "#EDE6DA",
  oat: "#CFC2AC", "natural oak": "#B08A5A", "smoked oak": "#7A5A3C", "warm oak": "#B08A5A",
  "fumed oak": "#5E4630", teak: "#8B5E3C", ink: "#2A2A26", sage: "#77806B",
};

export function PurchasePanel({ product, images, demoMode, whatsappNumber }: Props) {
  const router = useRouter();
  const addLine = useCart((s) => s.addLine);
  const [variantId, setVariantId] = useState<number | null>(product.variants.find((v: { stockQuantity: number | null; id: number }) => v.stockQuantity === null || v.stockQuantity > 0)?.id ?? product.variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const variant = product.variants.find((v: { id: number }) => v.id === variantId) ?? null;
  const unitPrice = Number(variant?.price ?? product.price ?? 0);
  const stock = variant ? variant.stockQuantity : product.stockQuantity;
  const soldOut = stock !== null && stock <= 0;
  const canBuy = product.price !== null && !soldOut;
  const quoteHref = `/custom-designs?type=${product.productType ?? "other"}&product=${product.slug}`;
  const image = variant?.imageUrl ?? images[0]?.url ?? null;

  function buildLine() {
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: image,
      unitPrice,
      variantId: variant?.id ?? null,
      variantName: variant?.name ?? null,
      quantity,
      stock,
      pricingOnRequest: product.pricingOnRequest,
      isDemo: product.isDemo,
    };
  }

  function addToCart() {
    if (!canBuy) {
      toast("This item is unavailable.", "error");
      return;
    }
    const result = addLine(buildLine());
    toast(result.message, result.ok ? "success" : "error");
  }

  function buyNow() {
    if (!canBuy) {
      toast("This item is unavailable.", "error");
      return;
    }
    window.sessionStorage.setItem("crekaar-buy-now", JSON.stringify(buildLine()));
    router.push("/checkout");
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    toast("Product link copied.", "success");
  }

  return (
    <>
      <div className="lg:sticky lg:top-28">
        <div className="flex flex-wrap items-center gap-2">
        </div>
        <h1 className="mt-3 text-[clamp(1.9rem,3.6vw,2.8rem)]">{product.name}</h1>
        {product.shortDescription ? <p className="mt-3 max-w-xl text-[0.97rem] leading-relaxed text-graphite">{product.shortDescription}</p> : null}

        <div className="mt-5">
          <Price price={product.price} compareAt={product.compareAtPrice} pricingOnRequest={product.pricingOnRequest} size="lg" />
        </div>

        {product.stockStatus && product.stockQuantity !== null ? (
          <p className="mt-5 text-sm text-graphite">
            {soldOut ? "Currently unavailable" : product.stockQuantity !== null && product.stockQuantity <= 5 ? `Only ${product.stockQuantity} available` : "In stock"}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-ink/20">
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-12 w-12 text-lg" aria-label="Decrease quantity">−</button>
            <span aria-live="polite" className="w-10 text-center text-sm tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => (stock !== null ? Math.min(stock, q + 1) : q + 1))}
              className="h-12 w-12 text-lg"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <Button onClick={addToCart} size="md" variant="brass" className="min-w-40 flex-1" disabled={soldOut}>
            {soldOut ? "Unavailable" : "Add to cart"}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={buyNow} className="flex-1">
            Buy now
          </Button>
          <Button variant="ghost" onClick={share} className="border border-ink/20 px-4">Share</Button>
        </div>

        <a
          href={whatsappHref(WHATSAPP_MESSAGES.product(product.name, typeof window !== "undefined" ? window.location.href : `/product/${product.slug}`), whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-11 items-center justify-center border border-olive/40 bg-olive/5 px-4 text-xs uppercase tracking-[0.14em] text-olive hover:bg-olive/10"
        >
          Ask about this piece on WhatsApp
        </a>

        <dl className="mt-7 space-y-2.5 border-t border-ink/10 pt-5 text-sm">
          {product.material ? <Row label="Material" value={product.material} /> : null}
          {product.dimensions ? <Row label="Dimensions" value={product.dimensions} /> : null}
          {product.deliveryInfo ? (
            <Row label="Delivery & installation" value={product.deliveryInfo} />
          ) : (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-graphite/70">Delivery &amp; installation</dt>
              <dd className="text-[0.68rem] uppercase tracking-[0.1em] text-brass-deep">Awaiting configuration</dd>
            </div>
          )}
          {product.warrantyInfo ? (
            <Row label="Warranty" value={product.warrantyInfo} />
          ) : (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-graphite/70">Warranty</dt>
              <dd className="text-[0.68rem] uppercase tracking-[0.1em] text-brass-deep">Awaiting configuration</dd>
            </div>
          )}
        </dl>
        <p className="mt-4 text-xs text-graphite/70">
          Need it adapted? <a href={quoteHref} className="underline">Request a custom quote</a> with your measurements.
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/15 bg-ivory/98 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{product.name}</p>
            <Price price={variant?.price ?? product.price} pricingOnRequest={product.pricingOnRequest} size="sm" />
          </div>
          <Button onClick={addToCart} size="sm" variant="brass" className="shrink-0" disabled={soldOut}>
            {soldOut ? "Unavailable" : "Add to cart"}
          </Button>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <dt className="text-graphite/70">{label}</dt>
      <dd className="max-w-[60%] text-right text-ink">{value}</dd>
    </div>
  );
}
