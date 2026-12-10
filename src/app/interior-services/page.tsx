/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { FAQS, PORTFOLIO_CATEGORIES, PROCESS_STEPS, SERVICES } from "@/lib/content";
import { getPortfolioProjects } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interior design services",
  description:
    "Architecture, complete interior design, custom furniture, modular kitchens, home furnishing, upholstery, home automation, construction and project management by Crekaar.",
  alternates: { canonical: "/interior-services" },
};

export default async function InteriorServicesPage() {
  const [settings, projects] = await Promise.all([getSettings(), getPortfolioProjects(undefined, settings_demo())]);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        <img
          src="https://images.pexels.com/photos/7195576/pexels-photo-7195576.jpeg?auto=compress&cs=tinysrgb&w=2000&h=1000&fit=crop"
          alt="Living room with timber joinery and layered seating"
          width={2000}
          height={1000}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"
        />
        <div className="container-editorial py-20 md:py-28">
          <p className="eyebrow text-brass">Interior services</p>
          <h1 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] leading-[1.04]">
            One practice for the drawing, the details and the making.
          </h1>
          <p className="mt-5 max-w-2xl text-ivory/80">
            Crekaar works across architecture, interiors and custom furniture — with production in our own workshop. Scope is
            agreed with you; nothing here promises a turnaround time or a fixed price.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/consultation" variant="brass">Book a consultation</ButtonLink>
            <ButtonLink href="/custom-designs" variant="secondary" className="border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory/10">Start a custom enquiry</ButtonLink>
          </div>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <SectionHeading eyebrow="What we do" title="Verified services" body="Ten services, exactly as Crekaar offers them. Each starts with a conversation and, where relevant, a site measure." />
        <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
          {SERVICES.map((service) => (
            <article key={service.slug} id={service.slug} className="grid gap-4 py-7 md:grid-cols-12 md:gap-8">
              <h2 className="font-display text-2xl md:col-span-4">{service.title}</h2>
              <p className="text-sm leading-relaxed text-graphite md:col-span-5">{service.blurb}</p>
              <div className="flex flex-wrap gap-3 md:col-span-3 md:justify-end">
                <Link href={`/consultation?service=${service.slug === "modular-kitchens" ? "modular-kitchen" : service.slug === "customised-modular" || service.slug === "home-furnishing" || service.slug === "upholstery" || service.slug === "project-management" ? "other" : service.slug}`} className="text-[0.68rem] uppercase tracking-[0.12em] underline">
                  Request consultation
                </Link>
                <Link href={`/custom-designs?service=${service.slug}`} className="text-[0.68rem] uppercase tracking-[0.12em] underline">
                  Custom quote
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper py-16 md:py-24">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-brass-deep">Design process</p>
            <h2 className="mt-3 text-[clamp(1.9rem,3.6vw,3rem)]">Four steps, from drawing to handover.</h2>
            <p className="mt-4 text-sm leading-relaxed text-graphite">
              3D renders and material samples come before cutting. Production happens on our own automated factory floor, then
              on-site assembly is planned to keep noise and mess to a minimum.
            </p>
          </div>
          <ol className="lg:col-span-7">
            {PROCESS_STEPS.map((step) => (
              <li key={step.number} className="grid grid-cols-[auto_1fr] gap-5 border-b border-ink/10 py-6 last:border-b-0">
                <span className="font-display text-2xl text-brass">{step.number}</span>
                <div>
                  <p className="font-display text-xl">{step.title}</p>
                  <p className="mt-1 text-sm text-graphite">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-brass-deep">Portfolio</p>
            <h2 className="mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)]">Rooms we have planned and made</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {projects.slice(0, 4).map((project) => (
                <Link key={project.id} href={`/portfolio/${project.slug}`} className="group">
                  <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
                    {project.coverImageUrl ? <img src={project.coverImageUrl} alt={project.title} width={800} height={600} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : null}
                  </div>
                  <p className="mt-2 text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">{project.category}</p>
                  <p className="font-display text-lg group-hover:text-brass-deep">{project.title}</p>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-xs text-graphite/60">
              {projects.some((p) => p.isDemo) ? "Some entries are DEMO placeholders. Replace them in Admin → Portfolio." : "Published Crekaar projects."}
            </p>
            <p className="mt-2 text-xs text-graphite/60">Portfolio categories include {PORTFOLIO_CATEGORIES.slice(0, 4).join(", ")} and more.</p>
          </div>
          <aside className="lg:col-span-5">
            <div className="border border-ink/10 bg-paper p-6">
              <p className="eyebrow text-brass-deep">Workshop</p>
              <h3 className="mt-2 font-display text-2xl">Manufacturing, in-house</h3>
              <p className="mt-3 text-sm leading-relaxed text-graphite">
                CNC cutting, shaping and edge-banding on an automated factory floor. On-site assembly with minimal noise and
                mess. This is why a drawing can become a piece that fits the room it was measured for.
              </p>
              <ButtonLink href="/about#workshop" variant="secondary" className="mt-5 w-full">About the workshop</ButtonLink>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-paper py-16">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-brass-deep">Questions</p>
            <h2 className="mt-3 text-[clamp(1.7rem,3vw,2.4rem)]">Before you enquire</h2>
            <p className="mt-3 text-sm text-graphite">Straight answers, based only on what is verified.</p>
          </div>
          <div className="lg:col-span-8">
            <div className="divide-y divide-ink/10 border-y border-ink/10">
              {FAQS.slice(1, 5).map((faq) => (
                <details key={faq.q} className="py-4">
                  <summary className="flex min-h-11 items-center justify-between gap-4 text-[0.95rem] font-medium">
                    {faq.q}
                    <span aria-hidden className="acc-icon text-lg text-graphite">+</span>
                  </summary>
                  <p className="pt-2 text-sm leading-relaxed text-graphite">{faq.a}</p>
                </details>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/consultation">Book a consultation</ButtonLink>
              <a href={whatsappHref(WHATSAPP_MESSAGES.general, settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center border border-olive/40 bg-olive/10 px-5 text-xs uppercase tracking-[0.14em] text-olive">
                WhatsApp {settings.phone_display}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function settings_demo() {
  return true;
}
