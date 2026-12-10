import type { Metadata } from "next";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { Breadcrumbs } from "@/components/ui";
import { SERVICE_TYPES } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a consultation",
  description: "Request a Crekaar consultation for architecture, interiors, custom furniture or a modular kitchen.",
  alternates: { canonical: "/consultation" },
};

export default async function ConsultationPage({ searchParams }: { searchParams: Promise<{ service?: string; context?: string }> }) {
  const [{ service }, settings] = await Promise.all([searchParams, getSettings()]);
  const defaultService = SERVICE_TYPES.some((s) => s.value === service) ? service : undefined;

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Consultation" }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h1 className="text-[clamp(2rem,4vw,3rem)]">Book a consultation</h1>
          <p className="mt-3 text-sm leading-relaxed text-graphite">
            Share the service, location and preferred slot. Our team reviews the request and contacts you to confirm
            availability.
          </p>
          <div className="mt-6 border border-brass/30 bg-brass/5 p-4 text-xs leading-relaxed text-graphite">
            <p className="font-semibold uppercase tracking-[0.14em] text-brass-deep">Not a confirmed booking</p>
            <p className="mt-1">
              Submitting this form creates a request with a reference number. Availability is confirmed by the team — no
              calendar integration is configured yet.
            </p>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-graphite/60">Phone / WhatsApp</dt>
              <dd><a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="underline">{settings.phone_display}</a></dd>
            </div>
            <div>
              <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-graphite/60">Hours</dt>
              <dd>{settings.working_hours}</dd>
            </div>
            <div>
              <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-graphite/60">Offices</dt>
              <dd>Pune (main office) · Amravati</dd>
            </div>
          </dl>
          <a href={whatsappHref(WHATSAPP_MESSAGES.general, settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center border border-olive/40 bg-olive/10 px-4 text-xs uppercase tracking-[0.12em] text-olive">
            Prefer WhatsApp? Message us
          </a>
        </div>
        <div className="lg:col-span-8">
          <div className="border border-ink/10 bg-paper p-6 md:p-8">
            <ConsultationForm defaultService={defaultService} whatsappNumber={settings.whatsapp_number} />
          </div>
        </div>
      </div>
    </div>
  );
}
