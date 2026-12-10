import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product/gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { LazyProductViewer } from "@/components/three/lazy-viewer";
import { ReviewForm } from "@/components/forms/review-form";
import { Badge, Breadcrumbs, ButtonLink, EmptyState, RatingStars } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ productSlug: string }> }): Promise<Metadata> {
  const { productSlug } = await params;
  const settings = await getSettings();
  const product = await getProductBySlug(productSlug, settings.demo_mode === "true");
  if (!product) return { title: "Product not found" };
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.shortDescription || `${product.name} by Crekaar.`,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.shortDescription ?? undefined,
      images: product.images[0]?.url ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ productSlug: string }> }) {
  const { productSlug } = await params;
  const settings = await getSettings();
  const includeDemo = settings.demo_mode === "true";
  const product = await getProductBySlug(productSlug, includeDemo);
  if (!product) notFound();
  const [related, user] = await Promise.all([getRelatedProducts(product, includeDemo, 4), getSessionUser()]);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Shop", item: "/shop" },
      ...(product.categorySlug ? [{ "@type": "ListItem", position: 3, name: product.categoryName, item: `/shop/${product.categorySlug}` }] : []),
      { "@type": "ListItem", position: product.categorySlug ? 4 : 3, name: product.name },
    ],
  };

  const showProductSchema = !product.isDemo && !product.pricingOnRequest && product.price !== null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {showProductSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description: product.shortDescription,
              sku: product.sku,
              image: product.images.map((i) => i.url),
              offers: {
                "@type": "Offer",
                priceCurrency: "INR",
                price: product.price,
                availability: product.stockStatus === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
              },
            }),
          }}
        />
      ) : null}

      <div className="container-editorial pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            ...(product.categorySlug ? [{ label: product.categoryName ?? "Category", href: `/shop/${product.categorySlug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-editorial grid gap-10 py-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery
            images={product.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt }))}
            name={product.name}
            modelAvailable={product.is3dEnabled}
          />
        </div>
        <div className="lg:col-span-5">
          <PurchasePanel product={product} images={product.images.map((i) => ({ url: i.url, alt: i.alt }))} demoMode={includeDemo} whatsappNumber={settings.whatsapp_number} />
        </div>
      </section>

      {product.is3dEnabled ? (
        <section className="container-editorial py-8" aria-labelledby="three-heading">
          <div className="border-t border-ink/10 pt-8">
            <p className="eyebrow text-brass-deep">3D</p>
            <h2 id="three-heading" className="mt-2 text-[clamp(1.5rem,2.6vw,2.1rem)]">Look at it from every side</h2>
            <p className="mt-2 max-w-2xl text-sm text-graphite">
              A lightweight preview in your browser. Selected finish, dimensions and exploded construction are also listed in
              the details below for keyboard and screen-reader use.
            </p>
            <div className="mt-6">
              <LazyProductViewer
                productName={product.name}
                productType={product.productType}
                materials={product.materials3d.map((m) => ({ id: m.id, name: m.name, colourHex: m.colourHex, roughness: m.roughness, metalness: m.metalness }))}
                posterUrl={product.model3dPosterUrl ?? product.images[0]?.url ?? null}
                glbUrl={product.model3dUrl}
                dimensions={product.dimensions}
                description={`${product.name}. ${product.shortDescription ?? ""} ${product.material ? `Made in ${product.material}.` : ""} ${product.dimensions ? `Dimensions ${product.dimensions}.` : ""}`}
              />
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-editorial grid gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-2xl">The detail</h2>
          <div className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
            <InfoBlock title="Description" open>
              <p className="whitespace-pre-line">{product.description}</p>
            </InfoBlock>
            <InfoBlock title="Specifications">
              <dl className="grid gap-2 sm:grid-cols-2">
                <Spec label="Category" value={product.categoryName ?? "—"} />
                <Spec label="Material" value={product.material ?? "Awaiting configuration"} />
                <Spec label="Colour" value={product.colour ?? "Awaiting configuration"} />
                <Spec label="Finish" value={product.finish ?? "Awaiting configuration"} />
                <Spec label="SKU" value={product.sku ?? "Awaiting configuration"} />
                <Spec label="Weight" value={product.weight ?? "Awaiting configuration"} />
                <Spec label="Customisable" value={product.isCustomisable ? "Yes — made to measure" : "Ready to order"} />
                <Spec label="Availability" value={product.stockStatus.replace(/_/g, " ")} />
              </dl>
            </InfoBlock>
            <InfoBlock title="Dimensions">
              <p>{product.dimensions ?? "Dimensions are confirmed during a custom enquiry."}</p>
            </InfoBlock>
            <InfoBlock title="Materials & finishes">
              {product.variants.length ? (
                <ul className="space-y-1.5">
                  {product.variants.map((v) => (
                    <li key={v.id}>
                      {v.name} — {[v.colour, v.finish, v.material].filter(Boolean).join(", ")}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Finish options are confirmed during a custom enquiry.</p>
              )}
            </InfoBlock>
            <InfoBlock title="Care instructions">
              <p>{product.careInstructions ?? "Care guidance is AWAITING CONFIGURATION."}</p>
            </InfoBlock>
            <InfoBlock title="Delivery & installation">
              <p>{product.deliveryInfo ?? "Delivery and installation information is AWAITING BUSINESS CONFIGURATION. No delivery promise is made here."}</p>
            </InfoBlock>
            <InfoBlock title="Warranty">
              <p>{product.warrantyInfo ?? "Warranty information is AWAITING BUSINESS CONFIGURATION. No coverage is implied."}</p>
            </InfoBlock>
          </div>

          <div className="mt-10" id="reviews">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">Reviews</h2>
              {product.ratingAvg !== null && product.reviews ? <RatingStars rating={product.ratingAvg} count={product.reviews.length} /> : null}
            </div>
            {product.reviews?.length ? (
              <ul className="mt-5 space-y-4">
                {product.reviews.map((review) => (
                  <li key={review.id} className="border border-ink/10 bg-paper p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-brass" aria-label={`${review.rating} out of 5`}>{"★".repeat(review.rating)}</span>
                      {review.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
                    </div>
                    {review.title ? <p className="mt-2 font-medium">{review.title}</p> : null}
                    <p className="mt-1 text-sm text-graphite">{review.body}</p>
                    <p className="mt-3 text-[0.65rem] uppercase tracking-[0.12em] text-graphite/60">
                      {review.authorName} · {formatDate(review.createdAt)} {review.isVerifiedPurchase ? "· Verified purchase" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-graphite">No reviews yet.</p>
            )}
            <div className="mt-6">
              <ReviewForm productId={product.id} signedIn={Boolean(user)} />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-ink/10 bg-paper p-6">
            <p className="eyebrow text-brass-deep">Made in our workshop</p>
            <p className="mt-3 font-display text-2xl leading-snug">Cut, shaped and edge-banded in Amravati.</p>
            <p className="mt-3 text-sm leading-relaxed text-graphite">
              CNC production and on-site assembly with minimal noise and mess. Need a different size, finish or internal
              layout? That is what the Custom Designs Studio is for.
            </p>
            <div className="mt-5 space-y-2">
              <ButtonLink href="/custom-designs" variant="secondary" className="w-full">Request a custom quote</ButtonLink>
              <ButtonLink href="/consultation" variant="ghost" className="w-full border border-ink/15">Book a consultation</ButtonLink>
            </div>
          </div>
          <p className="mt-4 text-xs text-graphite/70">
            Questions about this piece? Call <a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="underline">{settings.phone_display}</a> or use WhatsApp. {settings.working_hours}.
          </p>
        </aside>
      </section>

      <section className="container-editorial py-10">
        <div className="flex items-end justify-between gap-4 border-b border-ink/10 pb-4">
          <h2 className="text-2xl">You may also consider</h2>
          <Link href="/shop" className="link-underline text-xs uppercase tracking-[0.14em]">Shop all →</Link>
        </div>
        {related.length ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
            {related.map((item, i) => (
              <ProductCard key={item.id} product={item} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState className="mt-6" title="No related pieces yet" body="Explore the full catalogue to find something adjacent." action={<ButtonLink href="/shop" size="sm">Browse the catalogue</ButtonLink>} />
        )}
      </section>
    </>
  );
}

function InfoBlock({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group py-4">
      <summary className="flex min-h-11 items-center justify-between text-[0.95rem] font-medium">
        {title}
        <span aria-hidden className="acc-icon text-lg text-graphite transition-transform">+</span>
      </summary>
      <div className="pt-2 text-sm leading-relaxed text-graphite">{children}</div>
    </details>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ink/5 pb-1.5">
      <dt className="text-graphite/70">{label}</dt>
      <dd className="text-right text-ink capitalize">{value}</dd>
    </div>
  );
}
