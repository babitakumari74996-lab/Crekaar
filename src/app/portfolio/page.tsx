/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Breadcrumbs, ButtonLink, EmptyState } from "@/components/ui";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { PORTFOLIO_CATEGORIES } from "@/lib/content";
import { getPortfolioProjects } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Crekaar project categories across living and dining, modular kitchens, bedrooms, children's bedrooms and more.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, settings] = await Promise.all([searchParams, getSettings()]);
  const includeDemo = settings.demo_mode === "true";
  const validCategory = category && PORTFOLIO_CATEGORIES.includes(category) ? category : undefined;
  const projects = await getPortfolioProjects(validCategory, includeDemo);

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Portfolio" }]} />
      <h1 className="mt-6 text-[clamp(2.1rem,4.6vw,3.6rem)]">Portfolio</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">
        Selected rooms and compositions. Only published entries appear here; demo placeholders are labelled and are hidden when
        demo mode is off.
      </p>

      <nav aria-label="Portfolio categories" className="mt-6 flex flex-wrap gap-2">
        <Link href="/portfolio" className={!validCategory ? "border border-ink bg-ink px-3 py-2 text-xs text-ivory" : "border border-ink/15 px-3 py-2 text-xs hover:border-ink"}>
          All
        </Link>
        {PORTFOLIO_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/portfolio?category=${encodeURIComponent(cat)}`}
            className={validCategory === cat ? "border border-ink bg-ink px-3 py-2 text-xs text-ivory" : "border border-ink/15 px-3 py-2 text-xs hover:border-ink"}
          >
            {cat}
          </Link>
        ))}
      </nav>

      {projects.length ? (
        <div className="mt-10 grid gap-4 grid-cols-2 sm:gap-6 lg:gap-8 lg:grid-cols-3">
          {projects.map((project, i) => (
            <article key={project.id} className={i % 5 === 0 ? "lg:col-span-2" : ""}>
              <Link href={`/portfolio/${project.slug}`} className="group block">
                <div className={`overflow-hidden bg-stone-soft ${i % 5 === 0 ? "aspect-[16/9]" : "aspect-[4/5]"}`}>
                  {project.coverImageUrl ? (
                    <ImageWithFallback
                      src={project.coverImageUrl}
                      alt={project.title}
                      width={1200}
                      height={900}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">{project.category}</p>
                    <h2 className="mt-1 font-display text-xl group-hover:text-brass-deep">{project.title}</h2>
                    {project.description ? <p className="mt-1 line-clamp-2 text-sm text-graphite">{project.description}</p> : null}
                  </div>
                  {project.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState className="mt-8" title="No published projects in this category" body="Try another category, or start a conversation about your own project." action={<ButtonLink href="/consultation">Start a project</ButtonLink>} />
      )}
    </div>
  );
}
