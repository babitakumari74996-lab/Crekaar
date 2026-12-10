/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Breadcrumbs, ButtonLink } from "@/components/ui";
import { getPortfolioProject } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ projectSlug: string }> }): Promise<Metadata> {
  const { projectSlug } = await params;
  const project = await getPortfolioProject(projectSlug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.description || `${project.category} by Crekaar.`,
    alternates: { canonical: `/portfolio/${project.slug}` },
  };
}

export default async function PortfolioProjectPage({ params }: { params: Promise<{ projectSlug: string }> }) {
  const { projectSlug } = await params;
  const project = await getPortfolioProject(projectSlug);
  if (!project || !project.isPublished) notFound();

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Portfolio", href: "/portfolio" }, { label: project.title }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brass-deep">{project.category}</p>
          <h1 className="mt-2 text-[clamp(2rem,4.4vw,3.4rem)]">{project.title}</h1>
        </div>
        {project.isDemo ? <Badge tone="clay">DEMO project entry</Badge> : null}
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">
        {project.description ?? "Project notes are being prepared."}
      </p>
      <p className="mt-2 text-xs text-graphite/60">
        Client identities, project timelines and budgets are only published when verified. This page does not invent them.
      </p>

      <div className="mt-8 space-y-4">
        {project.coverImageUrl ? (
          <div className="aspect-[16/9] overflow-hidden bg-stone-soft">
            <img src={project.coverImageUrl} alt={`${project.title} cover`} width={1800} height={1000} className="h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          {project.images.map((image) => (
            <div key={image.id} className="aspect-[4/3] overflow-hidden bg-stone-soft">
              <img src={image.url} alt={image.alt} width={900} height={675} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {project.walkthroughUrl ? (
        <div className="mt-8 border border-ink/10 bg-paper p-5">
          <p className="font-display text-xl">3D walkthrough</p>
          <p className="mt-1 text-sm text-graphite">Available for this project.</p>
          <ButtonLink href={project.walkthroughUrl} variant="secondary" className="mt-3">Open walkthrough</ButtonLink>
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
        <ButtonLink href={`/consultation?service=interior-design&context=${encodeURIComponent(project.title)}`}>Start a project like this</ButtonLink>
        <ButtonLink href="/portfolio" variant="secondary">All projects</ButtonLink>
      </div>

      {project.related.length ? (
        <div className="mt-12">
          <h2 className="font-display text-2xl">Related projects</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {project.related.map((related) => (
              <Link key={related.id} href={`/portfolio/${related.slug}`} className="group">
                <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
                  {related.coverImageUrl ? <img src={related.coverImageUrl} alt={related.title} width={600} height={450} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : null}
                </div>
                <p className="mt-2 text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">{related.category}</p>
                <p className="font-display text-lg group-hover:text-brass-deep">{related.title}</p>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
