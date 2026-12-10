import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Breadcrumbs, EmptyState } from "@/components/ui";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { getCollections } from "@/lib/queries";
import { formatPriceLabel } from "@/lib/utils";
import { getCatalogue } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated Crekaar collections of ready-to-order furniture and made-to-measure workshop pieces.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [collections, settings] = await Promise.all([getCollections(), getSettings()]);
  const includeDemo = settings.demo_mode === "true";
  const previews = await Promise.all(
    collections.map((c) => getCatalogue({ collection: c.slug, pageSize: 12, includeDemo, sort: "featured" })),
  );
  void formatPriceLabel;

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
      <h1 className="mt-6 text-[clamp(2.1rem,4.6vw,3.6rem)]">Collections</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">
        Editorial groupings of pieces that work together. Each collection mixes ready-to-order items with work that can be made
        to your measurements.
      </p>

      {collections.length ? (
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {collections.map((collection, i) => (
            <Link key={collection.id} href={`/collections/${collection.slug}`} className="group block">
              <div className="aspect-[16/10] overflow-hidden bg-stone-soft">
                {collection.imageUrl ? (
                  <ImageWithFallback
                    src={collection.imageUrl}
                    alt={collection.name}
                    width={1200}
                    height={750}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : null}
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl group-hover:text-brass-deep">{collection.name}</p>
                  {collection.tagline ? <p className="text-sm text-graphite">{collection.tagline}</p> : null}
                </div>
                <div className="flex items-center gap-2">
                  {collection.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
                  <span className="text-xs text-graphite/70">{previews[i]?.total ?? 0} pieces</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState className="mt-8" title="No collections published" body="Published collections will appear here. Add them in Admin → Content." />
      )}
    </div>
  );
}
