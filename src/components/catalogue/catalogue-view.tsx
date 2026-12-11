/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { ActiveChips, FilterPanel, PageSizeSelect, SortDropdown } from "@/components/catalogue/filters";
import { Breadcrumbs, ButtonLink, EmptyState, Pagination, ProductCardSkeleton } from "@/components/ui";
import { activeFilterChips, catalogueHref, parseCatalogueParams, type SearchParamMap } from "@/lib/catalogue";
import { getCatalogue, getCatalogueFacets, getCategories } from "@/lib/queries";

const LABELS: Record<string, string> = {
  q: "Search",
  category: "Category",
  room: "Room",
  type: "Type",
  material: "Material",
  colour: "Colour",
  availability: "Availability",
  minPrice: "Min ₹",
  maxPrice: "Max ₹",
  customisable: "Customisable",
  collection: "Collection",
};

export type CatalogueViewProps = {
  basePath: string;
  searchParams: SearchParamMap;
  includeDemo: boolean;
  eyebrow?: string;
  heading: string;
  description?: string;
  imageUrl?: string | null;
  breadcrumbs: { label: string; href?: string }[];
  fixedCategory?: string;
  hideCategoryFilter?: boolean;
  subcategories?: { name: string; slug: string }[];
  showSearch?: boolean;
};

export async function CatalogueView(props: CatalogueViewProps) {
  const params = parseCatalogueParams(props.searchParams, props.includeDemo, props.fixedCategory);
  const [result, facets, categories] = await Promise.all([
    getCatalogue(params),
    getCatalogueFacets(props.includeDemo),
    getCategories(),
  ]);
  const typedFacets = facets as { materials: string[]; colours: string[]; rooms: string[]; types: string[] };
  const chips = activeFilterChips(props.searchParams, LABELS);

  return (
    <>
      <section className="border-b border-ink/10 bg-paper">
        <div className="container-editorial py-8 md:py-12">
          <Breadcrumbs items={props.breadcrumbs} />
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className={props.imageUrl ? "max-w-2xl" : undefined}>
              {props.eyebrow ? <p className="eyebrow text-brass-deep">{props.eyebrow}</p> : null}
              <h1 className="mt-3 text-[clamp(2rem,4.4vw,3.4rem)]">{props.heading}</h1>
              {props.description ? <p className="mt-4 max-w-2xl text-[0.97rem] leading-relaxed text-graphite">{props.description}</p> : null}
            </div>
            {props.imageUrl ? (
              <div className="aspect-[16/10] w-full overflow-hidden bg-stone-soft md:w-72">
                <img src={props.imageUrl} alt="" width={600} height={375} className="h-full w-full object-cover" />
              </div>
            ) : null}
          </div>

          {props.subcategories?.length ? (
            <nav aria-label="Subcategories" className="mt-6 flex flex-wrap gap-2">
              {props.subcategories.map((sc) => (
                <Link key={sc.slug} href={catalogueHref(props.basePath, props.searchParams, { category: sc.slug, page: undefined })} className="border border-ink/15 px-3 py-2 text-xs hover:border-ink">
                  {sc.name}
                </Link>
              ))}
            </nav>
          ) : null}

          {props.showSearch ? (
            <form action={props.basePath} method="get" role="search" className="mt-6 flex max-w-xl gap-2">
              <label htmlFor="catalogue-search" className="sr-only">Search this catalogue</label>
              <input
                id="catalogue-search"
                name="q"
                defaultValue={typeof props.searchParams.q === "string" ? props.searchParams.q : ""}
                placeholder="Search by name, material, room…"
                className="min-h-11 w-full border border-ink/20 bg-ivory px-3 text-sm"
              />
              <button type="submit" className="min-h-11 border border-ink bg-ink px-5 text-xs uppercase tracking-[0.14em] text-ivory">Search</button>
            </form>
          ) : null}
        </div>
      </section>

      <div className="container-editorial py-10 md:py-14">
        <div className="flex gap-10">
          <FilterPanel
            basePath={props.basePath}
            searchParams={props.searchParams}
            facets={typedFacets}
            categories={categories.filter((c) => c.slug !== props.fixedCategory).map((c: { name: string; slug: string }) => ({ name: c.name, slug: c.slug }))}
            total={result.total}
            hideCategory={props.hideCategoryFilter}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
              <p className="text-sm text-graphite">
                <span className="font-medium text-ink">{result.total}</span> {result.total === 1 ? "piece" : "pieces"}
                {params.q ? <> for “<span className="text-ink">{params.q}</span>”</> : null}
              </p>
              <div className="flex items-center gap-3">
                <PageSizeSelect basePath={props.basePath} searchParams={props.searchParams} />
                <SortDropdown basePath={props.basePath} searchParams={props.searchParams} />
              </div>
            </div>

            {chips.length ? (
              <div className="mt-4">
                <ActiveChips basePath={props.basePath} searchParams={props.searchParams} labels={LABELS} />
              </div>
            ) : null}

            {result.items.length ? (
              <div className="mt-6 min-w-0 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-2 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
                {result.items.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="mt-8">
                <EmptyState
                  title="Nothing matches those filters"
                  body="Try removing a filter, or start from a room category. Custom pieces are always available through the Custom Designs Studio."
                  action={
                    <>
                      <ButtonLink href={props.basePath} size="sm">Clear filters</ButtonLink>
                      <ButtonLink href="/custom-designs" size="sm" variant="secondary">Request a custom quote</ButtonLink>
                    </>
                  }
                />
                <div className="mt-6 flex flex-wrap gap-2">
                  {categories.slice(0, 8).map((c: { name: string; slug: string }) => (
                    <Link key={c.slug} href={`/shop/${c.slug}`} className="border border-ink/15 px-3 py-2 text-xs hover:border-ink">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Pagination
              page={result.page}
              pageCount={result.pageCount}
              buildHref={(page) => catalogueHref(props.basePath, props.searchParams, { page })}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function CatalogueSkeleton() {
  return (
    <div className="container-editorial py-12">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
