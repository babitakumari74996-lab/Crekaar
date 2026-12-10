/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Badge, ButtonLink, SectionHeading } from "@/components/ui";
import { ImageWithFallback } from "@/components/image-with-fallback";
import { PROCESS_STEPS, SERVICES, VALUES, FAQS } from "@/lib/content";
import { getCatalogue, getCategories, getCollections, getPortfolioProjects, getTestimonials } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crekaar — Architecture, Interiors & Custom Furniture",
  description:
    "Crekaar Interiors & Architects: architecture, complete interior design and custom furniture manufactured in our own workshop. Amravati and Pune, Maharashtra.",
  alternates: { canonical: "/" },
};

const HERO = "https://images.pexels.com/photos/12289388/pexels-photo-12289388.jpeg?auto=compress&cs=tinysrgb&w=2000&h=1300&fit=crop";

export default async function HomePage() {
  const settings = await getSettings();
  const includeDemo = settings.demo_mode === "true";
  const [collections, categories, bestsellers, portfolio, testimonials] = await Promise.all([
    getCollections(true),
    getCategories(),
    getCatalogue({ bestsellersOnly: true, pageSize: 12, includeDemo, sort: "featured" }),
    getPortfolioProjects(undefined, includeDemo),
    getTestimonials(includeDemo),
  ]);

  // Safe fallbacks for database queries
  const safeCollections = collections || [];
  const safeCategories = categories || [];
  const safeBestsellers = bestsellers || { items: [] };
  const safePortfolio = portfolio || [];
  const safeTestimonials = testimonials || [];

  const categoryTiles = safeCategories.slice(0, 12);
  const featuredCollections = safeCollections.slice(0, 5);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Crekaar Interiors & Architects",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    telephone: settings.phone_display,
    address: {
      "@type": "PostalAddress",
      streetAddress: "D16, Old Badnera bypass, MIDC Rd, MIDC",
      addressLocality: "Amravati",
      addressRegion: "Maharashtra",
      postalCode: "444606",
      addressCountry: "IN",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.google_rating,
      reviewCount: settings.google_review_count,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />

      {/* 7.1 Hero */}
      <section className="relative isolate flex min-h-[90vh] items-end overflow-hidden bg-ink lg:min-h-[88vh]">
        <ImageWithFallback
          src={HERO}
          alt="Warm minimal living room with a sectional sofa and round centre table"
          width={2000}
          height={1300}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-85 lg:opacity-85"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/5 lg:from-ink/85 lg:via-ink/35 lg:to-ink/10" />
        <div className="container-editorial w-full pb-16 pt-32 md:pb-20 lg:pb-14 lg:pt-32">
          <div className="max-w-3xl text-ivory">
            <h1 className="text-[clamp(2.4rem,6vw,4.8rem)] leading-[1.02]">
              Simplify your home,
              <br />
              without the hassle.
            </h1>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-ivory/80">
              Architecture, complete interiors and custom furniture — designed, prototyped in 3D and manufactured in our own
              Amravati workshop.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2">
              <div className="flex items-center gap-2">
                <ButtonLink href="/shop" variant="brass" size="md">
                  Shop now
                </ButtonLink>
                <ButtonLink href="/custom-designs" variant="secondary" size="sm" className="border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory/10">
                  Explore custom designs
                </ButtonLink>
              </div>
              <Link href="/consultation" className="link-underline px-2 py-1 text-xs text-ivory/85 whitespace-nowrap">
                Book a consultation →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7.2 Trust strip - hidden on mobile, visible on desktop */}
      <section aria-label="Crekaar at a glance" className="hidden lg:block border-b border-ink/10 bg-paper">
        <div className="container-editorial grid grid-cols-2 gap-y-6 py-8 md:grid-cols-4 md:divide-x md:divide-ink/10">
          {[
            { value: `${settings.google_rating} ★`, label: `${settings.google_review_count} Google reviews` },
            { value: `${settings.projects_completed}+`, label: "Projects completed" },
            { value: "In-house", label: "CNC workshop & manufacturing" },
            { value: "Amravati · Pune", label: "Two offices in Maharashtra" },
          ].map((item) => (
            <div key={item.label} className="px-2 md:px-6">
              <p className="font-display text-2xl md:text-[1.7rem]">{item.value}</p>
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.14em] text-graphite/70">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7.3 Featured collections */}
      <section className="container-editorial py-20 md:py-28">
        <SectionHeading
          eyebrow="Featured collections"
          title="Edit the rooms you live in"
          body="Curated groupings of ready-to-order pieces and made-to-measure work from the workshop."
          action={<Link href="/collections" className="link-underline text-xs uppercase tracking-[0.16em]">All collections →</Link>}
        />
        <div className="mt-10 grid gap-4 md:grid-cols-12">
          {featuredCollections.map((collection, i) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              className={
                i === 0
                  ? "group relative md:col-span-7 md:row-span-2"
                  : i === 1
                    ? "group relative md:col-span-5"
                    : "group relative md:col-span-3"
              }
            >
              <div className={`card-media relative overflow-hidden bg-stone-soft ${i === 0 ? "aspect-[4/3] md:h-full md:min-h-[520px]" : "aspect-[4/3] md:aspect-[3/2]"}`}>
                {collection.imageUrl ? (
                  <ImageWithFallback
                    src={collection.imageUrl}
                    alt={collection.name}
                    width={1200}
                    height={900}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-ivory md:p-6">
                  {collection.isDemo ? <Badge tone="clay" className="mb-2">DEMO</Badge> : null}
                  <p className="font-display text-[1.6rem] leading-tight">{collection.name}</p>
                  {collection.tagline ? <p className="mt-1 text-sm text-ivory/80">{collection.tagline}</p> : null}
                  <span className="mt-3 inline-block text-[0.68rem] uppercase tracking-[0.16em] underline">View the edit</span>
                </div>
              </div>
            </Link>
          ))}
          {featuredCollections.length === 0 ? (
            <p className="md:col-span-12 border border-dashed border-ink/20 p-8 text-sm text-graphite">
              Featured collections will appear here once published in Admin → Content.
            </p>
          ) : null}
        </div>
      </section>

      {/* 7.4 Bestsellers */}
      <section className="border-y border-ink/10 bg-paper py-20 md:py-28">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Bestsellers"
            title="Ready to order"
            body="Pieces with a configured price can be added to your cart. Anything marked Pricing on Request moves into the custom enquiry flow instead."
            action={<Link href="/shop" className="link-underline text-xs uppercase tracking-[0.16em]">Shop all →</Link>}
          />
          <div className="stagger mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {safeBestsellers.items.slice(0, 8).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
          {bestsellers.items.length === 0 ? (
            <p className="mt-8 border border-dashed border-ink/20 p-8 text-sm text-graphite">
              No bestsellers are published yet. Add products in Admin → Products.
            </p>
          ) : null}
        </div>
      </section>

      {/* 7.5 Shop by category */}
      <section className="container-editorial py-20 md:py-28">
        <SectionHeading eyebrow="Shop by category" title="Rooms, then pieces" body="Start from the room you are working on, or go straight to the piece." />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {categoryTiles.map((category) => (
            <Link key={category.id} href={`/shop/${category.slug}`} className="group">
              <div className="card-media aspect-square overflow-hidden rounded-full bg-stone-soft">
                {category.imageUrl ? (
                  <ImageWithFallback
                    src={category.imageUrl}
                    alt={category.name}
                    width={400}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <p className="mt-3 text-center text-[0.82rem] font-medium group-hover:text-brass-deep">{category.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7.6 Brand introduction */}
      <section className="bg-ink py-20 text-ivory md:py-28">
        <div className="container-editorial grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-graphite">
              <ImageWithFallback
                src="https://images.pexels.com/photos/7535050/pexels-photo-7535050.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop"
                alt="Warm modular kitchen with timber joinery and seating"
                width={1200}
                height={900}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 lg:pl-8">
            <p className="eyebrow text-brass">The studio</p>
            <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-tight">
              A design practice with its own workshop.
            </h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-ivory/75">
              Crekaar works across architecture, interiors and custom furniture. Spaces are visualised in 3D and material
              samples before production, then manufactured in our own workshop — CNC cutting, shaping and edge-banding — and
              assembled on site with minimal noise and mess.
            </p>
            <p className="mt-4 text-[0.98rem] leading-relaxed text-ivory/75">
              Main office in Pune; second office in Amravati. Led by founders Nikita Jain, principal architect, and Akshay
              Jadhao.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/about" variant="brass">About Crekaar</ButtonLink>
              <ButtonLink href="/portfolio" variant="secondary" className="border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory/10">
                See the portfolio
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* 7.7 Services */}
      <section className="container-editorial py-20 md:py-28">
        <SectionHeading
          eyebrow="Services"
          title="One team, from drawing to assembly"
          body="Only the services Crekaar actually offers — nothing padded out."
          action={<Link href="/interior-services" className="link-underline text-xs uppercase tracking-[0.16em]">All services →</Link>}
        />
        <div className="mt-10 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.slice(0, 8).map((service) => (
            <Link key={service.slug} href={`/interior-services#${service.slug}`} className="group bg-ivory p-6 transition hover:bg-paper">
              <p className="font-display text-xl leading-snug group-hover:text-brass-deep">{service.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-graphite/85">{service.blurb}</p>
              <span className="mt-4 inline-block text-[0.65rem] uppercase tracking-[0.16em] text-brass-deep">Read more →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7.8 Workshop + 7.9 process */}
      <section id="workshop" className="border-y border-ink/10 bg-paper py-20 md:py-28">
        <div className="container-editorial">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-brass-deep">The workshop</p>
              <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)]">Precision, in our own hands.</h2>
              <p className="mt-5 text-[0.98rem] leading-relaxed text-graphite">
                Our automated factory floor handles CNC cutting, shaping and edge-banding. Keeping production in-house is how
                a drawing becomes a piece that fits the room it was measured for.
              </p>
              <p className="mt-4 text-[0.98rem] leading-relaxed text-graphite">
                On site, assembly is planned to keep noise and mess to a minimum.
              </p>
              <Link href="/about#workshop" className="link-underline mt-6 inline-block text-xs uppercase tracking-[0.16em]">
                Inside the workshop →
              </Link>
            </div>
            <div className="lg:col-span-7">
              <ol className="divide-y divide-ink/10 border-y border-ink/10">
                {PROCESS_STEPS.map((step) => (
                  <li key={step.number} className="grid grid-cols-[auto_1fr] gap-5 py-6 md:gap-8">
                    <span className="font-display text-2xl text-brass">{step.number}</span>
                    <div>
                      <p className="font-display text-xl">{step.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-graphite">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 7.10 Featured portfolio */}
      <section className="container-editorial py-20 md:py-28">
        <SectionHeading
          eyebrow="Portfolio"
          title="Recent rooms and compositions"
          action={<Link href="/portfolio" className="link-underline text-xs uppercase tracking-[0.16em]">Full portfolio →</Link>}
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {safePortfolio.slice(0, 3).map((project) => (
            <Link key={project.id} href={`/portfolio/${project.slug}`} className="group">
              <div className="card-media aspect-[4/3] overflow-hidden bg-stone-soft">
                {project.coverImageUrl ? (
                  <img src={project.coverImageUrl} alt={project.title} width={900} height={675} loading="lazy" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-[0.65rem] uppercase tracking-[0.16em] text-graphite/60">{project.category}</p>
                  <p className="mt-1 font-display text-xl group-hover:text-brass-deep">{project.title}</p>
                </div>
                {project.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
              </div>
            </Link>
          ))}
          {portfolio.length === 0 ? (
            <p className="md:col-span-3 border border-dashed border-ink/20 p-8 text-sm text-graphite">
              Published portfolio projects will appear here. Add them in Admin → Portfolio.
            </p>
          ) : null}
        </div>
      </section>

      {/* 7.11 Testimonials */}
      <section className="border-y border-ink/10 bg-paper py-16">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-brass-deep">Credibility</p>
            <p className="mt-4 font-display text-[3.4rem] leading-none">
              {settings.google_rating}
              <span className="text-brass"> ★</span>
            </p>
            <p className="mt-2 text-sm text-graphite">{settings.google_review_count} Google reviews</p>
            <p className="mt-6 text-sm leading-relaxed text-graphite/80">
              Verified public rating. We do not publish invented testimonials; demo entries are labelled DEMO and are hidden
              when demo mode is switched off.
            </p>
          </div>
          <div className="lg:col-span-8">
            {safeTestimonials.length ? (
              <ul className="grid gap-5 sm:grid-cols-2">
                {safeTestimonials.slice(0, 4).map((item) => (
                  <li key={item.id} className="border border-ink/10 bg-ivory p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-brass" aria-label={`${item.rating} out of 5`}>{"★".repeat(item.rating)}</span>
                      {item.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-graphite">“{item.quote}”</p>
                    <p className="mt-4 text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">
                      {item.source === "google" ? "Google review" : item.source} · {item.authorName}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border border-dashed border-ink/20 p-8 text-sm text-graphite">
                No reviews are published yet. Verified Google rating: {settings.google_rating} ★ from{" "}
                {settings.google_review_count} reviews.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 7.12 About */}
      <section className="container-editorial py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow text-brass-deep">About us</p>
            <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-tight">
              A design practice with its own workshop.
            </h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-graphite">
              Crekaar works across architecture, interiors and custom furniture. Spaces are visualised in 3D and material
              samples before production, then manufactured in our own workshop — CNC cutting, shaping and edge-banding — and
              assembled on site with minimal noise and mess.
            </p>
            <p className="mt-4 text-[0.98rem] leading-relaxed text-graphite">
              Main office in Pune; second office in Amravati. Led by founders Nikita Jain, principal architect, and Akshay
              Jadhao.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/portfolio" variant="secondary" className="border-ink/30 text-ink hover:border-ink hover:bg-ink/5">
                See the portfolio
              </ButtonLink>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-stone-soft">
              <ImageWithFallback
                src="https://images.pexels.com/photos/7535050/pexels-photo-7535050.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop"
                alt="Warm modular kitchen with timber joinery and seating"
                width={1200}
                height={900}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <div key={value} className="p-6 border border-ink/10 bg-ivory">
              <p className="font-display text-xl">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7.13 Contact */}
      <section className="border-y border-ink/10 bg-paper py-20 md:py-28">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Contact"
            title="Let's talk about your space"
            body="Call, WhatsApp or fill the form — we respond within one working day."
          />
          <div className="mt-10 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <dl className="space-y-6 text-graphite">
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-graphite/50">Phone / WhatsApp</dt>
                  <dd className="mt-1">
                    <a href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="font-display text-2xl hover:text-brass-deep">
                      {settings.phone_display}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-graphite/50">Amravati</dt>
                  <dd className="mt-1 max-w-xs">{settings.amravati_address}</dd>
                </div>
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-graphite/50">Pune</dt>
                  <dd className="mt-1">{settings.pune_presence} (main office)</dd>
                </div>
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-graphite/50">Hours</dt>
                  <dd className="mt-1">{settings.working_hours}</dd>
                </div>
              </dl>
              <div className="mt-10">
                <p className="font-display text-lg">Follow the workshop</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 bg-brass px-4 text-sm font-medium text-white hover:bg-brass-deep">
                    WhatsApp
                  </a>
                  <a href="https://instagram.com/crekaar" target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 border border-ink/20 px-4 text-sm font-medium text-ink hover:bg-ink/5">
                    Instagram
                  </a>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7">
              <form className="space-y-4" action="/api/contact" method="POST">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-ink">Name</label>
                    <input type="text" id="name" name="name" required className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-ink">Phone</label>
                    <input type="tel" id="phone" name="phone" required className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-ink">Email</label>
                    <input type="email" id="email" name="email" required className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass" />
                  </div>
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-ink">City</label>
                    <input type="text" id="city" name="city" className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass" />
                  </div>
                </div>
                <div>
                  <label htmlFor="enquiryType" className="block text-sm font-medium text-ink">Enquiry type</label>
                  <select id="enquiryType" name="enquiryType" required className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass">
                    <option value="product">Product question</option>
                    <option value="custom-furniture">Custom furniture</option>
                    <option value="interior-design">Interior design</option>
                    <option value="consultation">Consultation</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-ink">Message</label>
                  <textarea id="message" name="message" rows={5} required className="mt-1.5 w-full rounded border border-ink/20 bg-ivory px-4 py-3 text-sm focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass" />
                </div>
                <button type="submit" className="inline-flex h-12 items-center justify-center bg-ink px-6 text-sm font-medium text-ivory hover:bg-ink/90 transition-colors">
                  Send message
                </button>
              </form>
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-16">
            <SectionHeading eyebrow="FAQ" title="Quick answers" />
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {FAQS.slice(0, 6).map((faq) => (
                <details key={faq.q} className="group border border-ink/10 bg-ivory p-5">
                  <summary className="flex items-start justify-between gap-4 font-display text-lg cursor-pointer list-none">
                    {faq.q}
                    <span className="text-brass-deep">+</span>
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-graphite">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7.14 Consultation CTA */}
      <section className="bg-brass-deep py-16 text-white md:py-20">
        <div className="container-editorial grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/70">Custom work</p>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-tight text-white">Tell us what you want to make.</h2>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-white/80">
              Custom furniture, modular kitchens or complete interiors. Start with dimensions and intent — pricing follows a
              conversation, never a fabricated number.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <ButtonLink href="/custom-designs" className="bg-white text-ink hover:bg-ivory">Request a custom quote</ButtonLink>
            <ButtonLink href="/consultation" variant="secondary" className="border-white/40 text-white hover:border-white hover:bg-white/10">
              Book a consultation
            </ButtonLink>
            <a
              href={whatsappHref(WHATSAPP_MESSAGES.general, settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center px-2 text-xs uppercase tracking-[0.16em] underline"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      {/* 7.13 Newsletter */}
      <section className="container-editorial py-16 md:py-20">
        <div className="grid gap-8 border border-ink/10 bg-paper p-7 md:grid-cols-2 md:p-10">
          <div>
            <p className="eyebrow text-brass-deep">Stay in touch</p>
            <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.3rem)]">Notes from the studio</h2>
            <p className="mt-3 text-sm text-graphite">
              New work, material studies and workshop notes. No frequent mail, no invented offers.
            </p>
          </div>
          <div className="flex items-center">
            <div className="w-full">
              <NewsletterForm source="home" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
