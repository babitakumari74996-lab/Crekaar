/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, SectionHeading } from "@/components/ui";
import { PROCESS_STEPS, VALUES } from "@/lib/content";
import { getPortfolioProjects } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Crekaar",
  description:
    "Crekaar Interiors & Architects — architecture, complete interior design and custom furniture, with in-house manufacturing in Amravati and Pune, Maharashtra.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, projects] = await Promise.all([getSettings(), getPortfolioProjects(undefined, true)]);
  return (
    <>
      <section className="container-editorial py-14 md:py-20">
        <p className="eyebrow text-brass-deep">About</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.2rem,5vw,4rem)] leading-[1.04]">
          Architecture, interiors and furniture — planned and made under one roof.
        </h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
              <img src="https://images.pexels.com/photos/7535050/pexels-photo-7535050.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop" alt="Warm kitchen and living space with timber joinery" width={1200} height={900} className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[1.02rem] leading-relaxed text-graphite">
              Crekaar Interiors &amp; Architects works across architecture, complete interior design and custom furniture.
              Projects are premium and personalised: each space is planned around the people who will use it, visualised in 3D
              with material samples, then produced in our own workshop.
            </p>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-graphite">
              Manufacturing in-house means CNC cutting, shaping and edge-banding on an automated factory floor, with on-site
              assembly planned to keep noise and mess minimal. The practice keeps the drawing and the making close together.
            </p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="border border-ink/10 bg-paper p-4">
                <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-graphite/60">Founders</dt>
                <dd className="mt-1 text-sm">{settings.founder_one}</dd>
                <dd className="text-sm">{settings.founder_two}</dd>
              </div>
              <div className="border border-ink/10 bg-paper p-4">
                <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-graphite/60">Credibility</dt>
                <dd className="mt-1 text-sm">{settings.google_rating} ★ · {settings.google_review_count} Google reviews</dd>
                <dd className="text-sm">{settings.projects_completed}+ projects completed</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper py-14 md:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-brass-deep">Studios</p>
            <h2 className="mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)]">Amravati and Pune</h2>
            <p className="mt-4 text-sm leading-relaxed text-graphite">
              The main office is in Pune, with a second office in Amravati. The Amravati address below is the verified one; the
              Pune street address is not published on this site yet.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="border border-ink/10 bg-ivory p-5">
              <p className="eyebrow text-brass">Amravati</p>
              <p className="mt-2 text-sm text-graphite">{settings.amravati_address}</p>
            </div>
            <div className="border border-ink/10 bg-ivory p-5">
              <p className="eyebrow text-brass">Pune</p>
              <p className="mt-2 text-sm text-graphite">{settings.pune_presence} (main office)</p>
              <p className="mt-2 text-xs text-graphite/70">Full address: AWAITING CONFIGURATION</p>
            </div>
            <div className="border border-ink/10 bg-ivory p-5 sm:col-span-2">
              <p className="eyebrow text-brass">Hours</p>
              <p className="mt-2 text-sm text-graphite">{settings.working_hours}</p>
              <p className="mt-2 text-sm text-graphite">Phone / WhatsApp: <a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="underline">{settings.phone_display}</a></p>
            </div>
          </div>
        </div>
      </section>

      <section id="workshop" className="container-editorial py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow text-brass-deep">The workshop</p>
            <h2 className="mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)]">Our own automated factory floor</h2>
            <p className="mt-4 text-sm leading-relaxed text-graphite">
              Custom furniture is manufactured in Crekaar&apos;s own workshop using CNC cutting, shaping and edge-banding. On-site
              assembly follows, with minimal noise and mess. This is the same process whether the piece is a single table or a
              complete modular kitchen.
            </p>
            <ol className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {PROCESS_STEPS.map((step) => (
                <li key={step.number} className="grid grid-cols-[auto_1fr] gap-4 py-4">
                  <span className="font-display text-xl text-brass">{step.number}</span>
                  <div>
                    <p className="font-medium">{step.title}</p>
                    <p className="text-sm text-graphite">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-4 lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
              <img src="https://images.pexels.com/photos/7534295/pexels-photo-7534295.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop" alt="Dining table and cabinetry in a warm interior" width={1200} height={900} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[16/9] overflow-hidden bg-stone-soft">
              <img src="https://images.pexels.com/photos/12277020/pexels-photo-12277020.jpeg?auto=compress&cs=tinysrgb&w=1200&h=675&fit=crop" alt="Sideboard and console detail with a plant" width={1200} height={675} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-ink py-14 text-ivory md:py-20">
        <div className="container-editorial">
          <p className="eyebrow text-brass">Values</p>
          <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)]">Seven words the practice works by</h2>
          <ul className="mt-8 grid grid-cols-2 gap-px bg-ivory/15 sm:grid-cols-4">
            {VALUES.map((value) => (
              <li key={value} className="bg-ink p-5 font-display text-2xl">{value}</li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-xs text-ivory/60">
            No founding year, awards or press mentions are published here because they are not verified in our source material.
          </p>
        </div>
      </section>

      <section className="container-editorial py-14 md:py-20">
        <SectionHeading eyebrow="Portfolio" title="Work you can walk through" action={<Link href="/portfolio" className="link-underline text-xs uppercase tracking-[0.16em]">Full portfolio →</Link>} />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {projects.slice(0, 3).map((project) => (
            <Link key={project.id} href={`/portfolio/${project.slug}`} className="group">
              <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
                {project.coverImageUrl ? <img src={project.coverImageUrl} alt={project.title} width={800} height={600} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : null}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <p className="font-display text-lg group-hover:text-brass-deep">{project.title}</p>
                {project.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/consultation">Book a consultation</ButtonLink>
          <ButtonLink href="/interior-services" variant="secondary">Explore services</ButtonLink>
        </div>
      </section>
    </>
  );
}
