import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, ButtonLink } from "@/components/ui";
import { FAQS } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Crekaar furniture, custom work, 3D previews and consultations.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const settings = await getSettings();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  return (
    <div className="container-editorial py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)]">Questions, answered</h1>
      <p className="mt-3 max-w-2xl text-sm text-graphite">
        Only verified information. If something is not confirmed, we say so rather than inventing an answer.
      </p>
      <div className="mt-8 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
        {FAQS.map((faq) => (
          <details key={faq.q} className="py-4">
            <summary className="flex min-h-11 items-center justify-between gap-4 text-[0.98rem] font-medium">
              {faq.q}
              <span aria-hidden className="acc-icon text-lg text-graphite">+</span>
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-graphite">{faq.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/contact">Ask us directly</ButtonLink>
        <a href={whatsappHref(WHATSAPP_MESSAGES.general, settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center border border-olive/40 bg-olive/10 px-5 text-xs uppercase tracking-[0.14em] text-olive">
          WhatsApp {settings.phone_display}
        </a>
        <Link href="/shipping-policy" className="inline-flex min-h-12 items-center px-2 text-xs uppercase tracking-[0.14em] underline">Shipping policy</Link>
      </div>
    </div>
  );
}
