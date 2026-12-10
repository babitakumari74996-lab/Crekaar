import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogueView } from "@/components/catalogue/catalogue-view";
import { getCategories, getCategoryBySlug } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import type { SearchParamMap } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ categorySlug: string }> }): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = await getCategoryBySlug(categorySlug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.seoTitle || category.name,
    description: category.seoDescription || category.description || `${category.name} by Crekaar.`,
    alternates: { canonical: `/shop/${category.slug}` },
    robots: category.isEnabled ? undefined : { index: false },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<SearchParamMap>;
}) {
  const [{ categorySlug }, sp, settings, categories] = await Promise.all([params, searchParams, getSettings(), getCategories()]);
  const category = await getCategoryBySlug(categorySlug);
  if (!category || !category.isEnabled) notFound();

  const rooms = categories.filter((c) => ["living-room", "dining-room", "bedroom", "modular-kitchens"].includes(c.slug));
  const pieces = categories.filter((c) => !rooms.some((r) => r.slug === c.slug));

  return (
    <CatalogueView
      basePath={`/shop/${category.slug}`}
      searchParams={sp}
      includeDemo={settings.demo_mode === "true"}
      eyebrow="Category"
      heading={category.name}
      description={category.description ?? undefined}
      imageUrl={category.imageUrl}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: category.name }]}
      fixedCategory={category.slug}
      hideCategoryFilter
      subcategories={[...rooms, ...pieces].filter((c) => c.slug !== category.slug).slice(0, 6)}
    />
  );
}
