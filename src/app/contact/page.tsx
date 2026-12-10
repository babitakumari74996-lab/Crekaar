import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { Breadcrumbs } from "@/components/ui";
import { getSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Crekaar Interiors & Architects — phone and WhatsApp +91 80900 40088, Amravati workshop and Pune office.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const mapQuery = encodeURIComponent(settings.amravati_address);
  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="mt-6 text-[clamp(2.1rem,4.6vw,3.6rem)]">Contact Crekaar</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">
        For a product question, a custom piece or a complete interior project. We reply during working hours — Monday closed,
        Tuesday–Sunday 10:00 AM – 8:00 PM.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">Phone / WhatsApp</p>
            <a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="mt-2 block font-display text-2xl hover:text-brass-deep">
              {settings.phone_display}
            </a>
            <a
              href={whatsappHref(WHATSAPP_MESSAGES.general, settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center border border-olive/40 bg-olive/10 px-4 text-xs uppercase tracking-[0.12em] text-olive"
            >
              Chat on WhatsApp
            </a>
          </div>
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">Amravati office</p>
            <p className="mt-2 text-sm text-graphite">{settings.amravati_address}</p>
          </div>
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">Pune</p>
            <p className="mt-2 text-sm text-graphite">{settings.pune_presence} (main office)</p>
            <p className="mt-1 text-xs text-graphite/70">Street address: AWAITING CONFIGURATION</p>
          </div>
          <div className="border border-ink/10 bg-paper p-5">
            <p className="eyebrow text-brass-deep">Working hours</p>
            <p className="mt-2 text-sm text-graphite">{settings.working_hours}</p>
          </div>
          <div className="overflow-hidden border border-ink/10 bg-paper">
            <iframe
              title="Map showing the Crekaar Amravati office"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              width="100%"
              height="280"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block"
            />
            <p className="p-3 text-xs text-graphite/70">Map pins the verified Amravati address only.</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-ink/10 bg-paper p-6 md:p-8">
            <p className="eyebrow text-brass-deep">Send a message</p>
            <h2 className="mt-2 font-display text-2xl">Tell us what you need</h2>
            <p className="mt-2 text-sm text-graphite">
              Your enquiry is stored securely and visible to the Crekaar team in the admin inbox. Email notifications are
              AWAITING CONFIGURATION.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
