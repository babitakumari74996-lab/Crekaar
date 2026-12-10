import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogueView } from "@/components/catalogue/catalogue-view";
import { getCollectionBySlug } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import type { SearchParamMap } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ collectionSlug: string }> }): Promise<Metadata> {
  const { collectionSlug } = await params;
  const collection = await getCollectionBySlug(collectionSlug);
  if (!collection) return { title: "Collection not found" };
  return {
    title: collection.name,
    description: collection.description ?? collection.tagline ?? `The ${collection.name} collection by Crekaar.`,
    alternates: { canonical: `/collections/${collection.slug}` },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ collectionSlug: string }>;
  searchParams: Promise<SearchParamMap>;
}) {
  const [{ collectionSlug }, sp, settings] = await Promise.all([params, searchParams, getSettings()]);
  const collection = await getCollectionBySlug(collectionSlug);
  if (!collection || !collection.isPublished) notFound();

  return (
    <CatalogueView
      basePath={`/collections/${collection.slug}`}
      searchParams={{ ...sp, collection: collection.slug }}
      includeDemo={settings.demo_mode === "true"}
      eyebrow="Collection"
      heading={collection.name}
      description={collection.description ?? collection.tagline ?? undefined}
      imageUrl={collection.imageUrl}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: collection.name }]}
      hideCategoryFilter={false}
    />
  );
}
