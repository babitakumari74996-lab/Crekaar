import type { Metadata } from "next";
import { CatalogueView } from "@/components/catalogue/catalogue-view";
import { getSettings } from "@/lib/settings";
import type { SearchParamMap } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop furniture",
  description:
    "Browse Crekaar furniture by room and type. Ready-to-order pieces with configured pricing, and made-to-measure work priced on request.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParamMap> }) {
  const sp = await searchParams;
  const settings = await getSettings();
  return (
    <CatalogueView
      basePath="/shop"
      searchParams={sp}
      includeDemo={settings.demo_mode === "true"}
      eyebrow="The catalogue"
      heading="Furniture, ready and made to measure"
      description="Every piece is produced in Crekaar's own workshop. Items with a configured price can be ordered online; made-to-measure work is quoted after a conversation."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      showSearch
    />
  );
}
