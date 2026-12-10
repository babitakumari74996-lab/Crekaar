import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { POLICY_LINKS, SERVICES } from "@/lib/content";
import type { Settings } from "@/lib/settings";

export function SiteFooter({ settings, categories }: { settings: Settings; categories: { name: string; slug: string }[] }) {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-ivory">
      <div className="container-editorial py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="font-display text-2xl tracking-[0.02em]">
              Crekaar
            </Link>
            <p className="mt-3 text-[0.62rem] uppercase tracking-[0.22em] text-brass">{settings.brand_legal}</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
              {settings.brand_tagline} Amravati · Pune.
            </p>
            <dl className="mt-8 space-y-3 text-sm text-ivory/75">
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-ivory/45">Phone / WhatsApp</dt>
                <dd>
                  <a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="hover:text-white">
                    {settings.phone_display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-ivory/45">Amravati</dt>
                <dd className="max-w-xs">{settings.amravati_address}</dd>
              </div>
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-ivory/45">Pune</dt>
                <dd>{settings.pune_presence} (main office)</dd>
              </div>
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-ivory/45">Hours</dt>
                <dd>{settings.working_hours}</dd>
              </div>
            </dl>
          </div>

          <nav aria-label="Shop" className="lg:col-span-2">
            <p className="eyebrow text-brass">Shop</p>
            <ul className="mt-4 space-y-2 text-sm text-ivory/75">
              <li><Link href="/shop" className="hover:text-white">All furniture</Link></li>
              {categories.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`} className="hover:text-white">{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services" className="lg:col-span-2">
            <p className="eyebrow text-brass">Services</p>
            <ul className="mt-4 space-y-2 text-sm text-ivory/75">
              {SERVICES.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link href={`/interior-services#${s.slug}`} className="hover:text-white">{s.title}</Link>
                </li>
              ))}
              <li><Link href="/custom-designs" className="hover:text-white">Custom Designs Studio</Link></li>
              <li><Link href="/consultation" className="hover:text-white">Book a consultation</Link></li>
            </ul>
          </nav>

          <nav aria-label="Company" className="lg:col-span-2">
            <p className="eyebrow text-brass">Company</p>
            <ul className="mt-4 space-y-2 text-sm text-ivory/75">
              <li><Link href="/portfolio" className="hover:text-white">Portfolio</Link></li>
              <li><Link href="/interior-services" className="hover:text-white">Interior services</Link></li>
              <li><Link href="/account" className="hover:text-white">Your account</Link></li>
              <li><Link href="/admin/login" className="hover:text-white">Admin</Link></li>
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="eyebrow text-brass">Policies</p>
            <ul className="mt-4 space-y-2 text-sm text-ivory/75">
              {POLICY_LINKS.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="hover:text-white">{p.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-ivory/15 pt-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-snug">
              Spaces made around you — architecture, interiors and custom furniture.
            </p>
            <p className="mt-3 text-xs text-ivory/55">
              {settings.google_rating} ★ Google rating · {settings.google_review_count} Google reviews · {settings.projects_completed}+ projects completed.
            </p>
          </div>
          <div className="lg:col-span-6">
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/50">
          <p>© {new Date().getFullYear()} Crekaar Interiors &amp; Architects. All rights reserved.</p>
          <p>
            Demo catalogue mode:{" "}
            <span className="uppercase tracking-[0.14em]">{settings.demo_mode === "true" ? "enabled" : "disabled"}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
