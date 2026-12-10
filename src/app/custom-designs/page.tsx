import type { Metadata } from "next";
import Link from "next/link";
import { CustomStudio } from "@/components/forms/custom-studio";
import { Badge, Breadcrumbs, ButtonLink } from "@/components/ui";
import { PROCESS_STEPS } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Custom designs studio",
  description: "Request custom furniture, modular kitchens and made-to-measure pieces from Crekaar's own workshop. Pricing on request.",
  alternates: { canonical: "/custom-designs" },
};

export default async function CustomDesignsPage({ searchParams }: { searchParams: Promise<{ type?: string; product?: string }> }) {
  const [{ type, product }, settings] = await Promise.all([searchParams, getSettings()]);
  const context = product ? `Product page reference: /product/${product}` : undefined;

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Custom designs" }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brass-deep">Custom designs studio</p>
          <h1 className="mt-2 max-w-2xl text-[clamp(2.1rem,4.6vw,3.6rem)]">Tell us what you want to make.</h1>
        </div>
        <ButtonLink href="/custom-designs/room-visualizer" variant="secondary" size="sm">Open room visualiser</ButtonLink>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">
        Custom furniture, modular kitchens, wardrobes and storage are quoted after a conversation about dimensions, materials
        and finish. There is no price on this page because none has been confirmed.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="border border-ink/10 bg-paper p-6 md:p-8">
            <CustomStudio whatsappNumber={settings.whatsapp_number} defaultType={type} productContext={context} />
          </div>
        </div>
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">What happens next</p>
            <ol className="mt-3 space-y-3 text-sm text-graphite">
              <li><span className="font-medium text-ink">1. Review.</span> The team reads your requirements and reference images.</li>
              <li><span className="font-medium text-ink">2. Conversation.</span> We discuss dimensions, materials and finish.</li>
              <li><span className="font-medium text-ink">3. Drawing &amp; prototype.</span> 3D renders and material samples before production.</li>
              <li><span className="font-medium text-ink">4. Quote.</span> A written quotation, agreed before we cut anything.</li>
            </ol>
          </div>
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">Manufacturing</p>
            <ul className="mt-3 space-y-2 text-sm text-graphite">
              {PROCESS_STEPS.map((s) => (
                <li key={s.number}><span className="text-brass">{s.number}</span> {s.title}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-graphite/70">CNC cutting, shaping and edge-banding in our own workshop.</p>
          </div>
          <div className="border border-ink/10 bg-paper p-5 text-sm">
            <p className="eyebrow text-brass-deep">Pricing on request</p>
            <p className="mt-2 text-graphite">Never a fabricated price. Budget ranges in the form are guidance only.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="brass">Quoted after conversation</Badge>
              <Badge>Made to measure</Badge>
            </div>
          </div>
          <p className="text-xs text-graphite/70">
            Prefer to talk? Call or WhatsApp{" "}
            <Link href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="underline">{settings.phone_display}</Link>. {settings.working_hours}.
          </p>
        </aside>
      </div>
    </div>
  );
}
