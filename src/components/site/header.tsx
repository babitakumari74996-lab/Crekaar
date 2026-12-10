"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV_LINKS, SHOP_MEGA_COLUMNS } from "@/lib/content";
import { cartCount, useCart } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn, whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

type HeaderProps = {
  phoneDisplay: string;
  whatsappNumber: string;
  categories: { name: string; slug: string }[];
  collections: { name: string; slug: string; tagline: string | null; imageUrl: string | null }[];
  user: { name: string; role: string } | null;
};

export function SiteHeader({ phoneDisplay, whatsappNumber, categories, collections, user }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mega, setMega] = useState<"shop" | "collections" | null>(null);
  const lines = useCart((s) => s.lines);
  const setCartOpen = useCart((s) => s.setCartOpen);
  const setSearchOpen = useCart((s) => s.setSearchOpen);
  const [mounted, setMounted] = useState(false);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const drawerRef = useFocusTrap<HTMLDivElement>(mobileOpen, closeMobile);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 12);
      
      // Auto-hide header logic
      if (currentScrollY > 100) {
        if (currentScrollY > lastScrollY.current) {
          // Scrolling down - hide header
          setHeaderHidden(true);
        } else {
          // Scrolling up - show header
          setHeaderHidden(false);
        }
      } else {
        // Near top - always show header
        setHeaderHidden(false);
      }
      lastScrollY.current = currentScrollY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMega(null);
  }, [pathname]);

  const cartQty = mounted ? cartCount(lines) : 0;
  const wishQty = 0; // Wishlist not yet implemented

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[60] border-b transition-all duration-300",
          scrolled ? "border-ink/10 bg-ivory/95 backdrop-blur-md shadow-[0_1px_20px_rgba(30,30,28,0.06)]" : "border-transparent bg-ivory",
          headerHidden ? "-translate-y-full" : "translate-y-0",
        )}
        onMouseLeave={() => setMega(null)}
      >
        <div className="container-editorial">
          <div className={cn("flex items-center justify-between gap-4 transition-all duration-500", scrolled ? "h-14" : "h-16 md:h-20")}>
            <div className="flex items-center justify-between gap-2 md:hidden w-full">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex h-11 w-11 items-center justify-center"
                  aria-label="Open menu"
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                >
                  <span aria-hidden className="space-y-[5px]">
                    <span className="block h-px w-6 bg-ink" />
                    <span className="block h-px w-6 bg-ink" />
                    <span className="block h-px w-4 bg-ink" />
                  </span>
                </button>

                <Link href="/" className="group flex flex-col items-start leading-none">
                  <span className="font-display text-[1.55rem] tracking-[0.02em]">Crekaar</span>
                  <span className="mt-1 text-[0.5rem] uppercase tracking-[0.28em] text-brass-deep">
                    Interiors &amp; Architects
                  </span>
                </Link>
              </div>
              
              <div className="flex items-center gap-1 ms-auto">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                  aria-label="Search products"
                >
                  <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16.5 16.5 4 4" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                  aria-label={`Cart, ${cartQty} items`}
                >
                  <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M5 8h14l-1.2 11H6.2L5 8Z" />
                    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
                  </svg>
                  {cartQty > 0 ? (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] font-semibold text-ivory">
                      {cartQty}
                    </span>
                  ) : null}
                </button>
                <Link
                  href={user ? "/account" : "/account/login"}
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                  aria-label={user ? "Your account" : "Account login"}
                >
                  <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <circle cx="12" cy="8" r="3.6" />
                    <path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
                  </svg>
                </Link>
              </div>
            </div>

            <Link href="/" className="hidden md:group md:flex md:flex-col md:items-start md:leading-none">
              <span className="font-display text-[1.55rem] tracking-[0.02em] md:text-[1.75rem]">Crekaar</span>
              <span className="mt-1 text-[0.5rem] uppercase tracking-[0.28em] text-brass-deep md:text-[0.55rem]">
                Interiors &amp; Architects
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:justify-center lg:flex-1 lg:gap-8">
              {NAV_LINKS.map((link) => {
                if (link.mega) {
                  return (
                    <button
                      key={link.href}
                      type="button"
                      aria-expanded={mega === link.mega}
                      aria-haspopup="true"
                      onClick={() => setMega(mega === link.mega ? null : link.mega!)}
                      className={cn(
                        "flex items-center gap-1.5 py-2 text-[0.78rem] uppercase tracking-[0.16em] transition-colors",
                        mega === link.mega ? "text-brass-deep" : "text-ink hover:text-brass-deep",
                      )}
                    >
                      {link.label}
                      <span aria-hidden className={cn("text-[0.55rem] transition-transform", mega === link.mega && "rotate-180")}>▾</span>
                    </button>
                  );
                }
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "link-underline py-2 text-[0.78rem] uppercase tracking-[0.16em] transition-colors",
                      pathname === link.href ? "text-brass-deep" : "text-ink hover:text-brass-deep",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-1 ms-auto">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                aria-label="Search products"
              >
                <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16.5 16.5 4 4" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                aria-label={`Cart, ${cartQty} items`}
              >
                <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M5 8h14l-1.2 11H6.2L5 8Z" />
                  <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
                </svg>
                {cartQty > 0 ? (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] font-semibold text-ivory">
                    {cartQty}
                  </span>
                ) : null}
              </button>
              <Link
                href={user ? "/account" : "/account/login"}
                className="flex h-10 w-10 items-center justify-center text-ink hover:text-brass-deep transition-colors"
                aria-label={user ? "Your account" : "Account login"}
              >
                <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <circle cx="12" cy="8" r="3.6" />
                  <path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {mega ? (
          <div
            className="absolute left-0 right-0 top-full hidden border-b border-ink/10 bg-ivory shadow-[0_30px_60px_-30px_rgba(30,30,28,0.35)] lg:block"
            onMouseEnter={() => setMega(mega)}
          >
            <div className="container-editorial grid grid-cols-12 gap-10 py-10">
              {mega === "shop" ? (
                <>
                  <div className="col-span-7 grid grid-cols-3 gap-8">
                    {SHOP_MEGA_COLUMNS.map((col) => (
                      <div key={col.title}>
                        <p className="eyebrow mb-4 text-brass-deep">{col.title}</p>
                        <ul className="space-y-2.5">
                          {col.links.map((link) => (
                            <li key={link.href}>
                              <Link href={link.href} className="link-underline text-sm text-graphite hover:text-ink">
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <div className="col-span-3">
                      <p className="eyebrow mb-4 text-brass-deep">All categories</p>
                      <ul className="grid grid-cols-1 gap-1.5">
                        {categories.slice(0, 8).map((c) => (
                          <li key={c.slug}>
                            <Link href={`/shop/${c.slug}`} className="text-sm text-graphite hover:text-ink hover:underline">
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <MegaFeature
                    image="https://images.pexels.com/photos/7535050/pexels-photo-7535050.jpeg?auto=compress&cs=tinysrgb&w=900&h=1100&fit=crop"
                    eyebrow="Made in our workshop"
                    title="Furniture, cut and finished in-house"
                    body="CNC cutting, shaping and edge-banding, then on-site assembly with minimal noise and mess."
                    href="/collections/made-in-the-workshop"
                    cta="View the edit"
                  />
                </>
              ) : (
                <>
                  <div className="col-span-7 grid grid-cols-3 gap-6">
                    {collections.slice(0, 3).map((c) => (
                      <Link key={c.slug} href={`/collections/${c.slug}`} className="group block">
                        <div className="card-media aspect-[4/3] overflow-hidden bg-stone-soft">
                          {c.imageUrl ? (
                            <img src={c.imageUrl} alt={c.name} width={600} height={450} className="h-full w-full object-cover" />
                          ) : null}
                        </div>
                        <p className="mt-3 font-display text-lg group-hover:text-brass-deep">{c.name}</p>
                        {c.tagline ? <p className="mt-1 text-xs text-graphite/80">{c.tagline}</p> : null}
                      </Link>
                    ))}
                    <div className="col-span-3 border-t border-ink/10 pt-5">
                      <Link href="/collections" className="link-underline text-xs uppercase tracking-[0.16em]">
                        View all collections →
                      </Link>
                    </div>
                  </div>
                  <MegaFeature
                    image="https://images.pexels.com/photos/12289388/pexels-photo-12289388.jpeg?auto=compress&cs=tinysrgb&w=900&h=1100&fit=crop"
                    eyebrow="Custom designs"
                    title="Tell us what you want to make"
                    body="Custom furniture, modular kitchens or complete interiors — start with the blueprint."
                    href="/custom-designs"
                    cta="Start a custom enquiry"
                  />
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[75] lg:hidden" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={closeMobile} aria-hidden />
          <div ref={drawerRef} className="absolute inset-y-0 left-0 flex w-[90%] max-w-sm flex-col overflow-y-auto bg-ivory p-6">
            <div className="flex items-center justify-between">
              <Link href="/" onClick={closeMobile} className="font-display text-xl tracking-[0.02em]">
                Crekaar
              </Link>
              <button type="button" onClick={closeMobile} className="flex h-11 w-11 items-center justify-center border border-ink/15 text-lg" aria-label="Close menu">
                ×
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-8 flex-1 space-y-1">
              <Link href="/" onClick={closeMobile} className="block py-3 text-lg">Home</Link>
              <details className="border-y border-ink/10 py-1">
                <summary className="flex min-h-11 items-center justify-between py-3 text-lg">
                  Shop <span aria-hidden className="acc-icon text-sm text-graphite">+</span>
                </summary>
                <div className="pb-4 pl-2">
                  {SHOP_MEGA_COLUMNS.map((col) => (
                    <div key={col.title} className="mb-3">
                      <p className="eyebrow text-[0.6rem] text-brass-deep">{col.title}</p>
                      <ul className="mt-1.5 space-y-1">
                        {col.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} onClick={closeMobile} className="block py-1.5 text-sm text-graphite">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <Link href="/shop" onClick={closeMobile} className="text-xs uppercase tracking-[0.14em] text-brass-deep">
                    Shop all →
                  </Link>
                </div>
              </details>
              <details className="border-b border-ink/10 py-1">
                <summary className="flex min-h-11 items-center justify-between py-3 text-lg">
                  Collections <span aria-hidden className="acc-icon text-sm text-graphite">+</span>
                </summary>
                <ul className="space-y-1 pb-4 pl-2">
                  {collections.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/collections/${c.slug}`} onClick={closeMobile} className="block py-1.5 text-sm text-graphite">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/collections" onClick={closeMobile} className="block pt-2 text-xs uppercase tracking-[0.14em] text-brass-deep">
                      All collections →
                    </Link>
                  </li>
                </ul>
              </details>
              {NAV_LINKS.filter((l) => !l.mega && l.href !== "/").map((l) => (
                <Link key={l.href} href={l.href} onClick={closeMobile} className="block py-3 text-lg">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 pb-6">
              <div className="flex items-center gap-4 text-sm">
                <Link href={user ? "/account" : "/account/login"} onClick={closeMobile} className="underline">
                  {user ? `Hi, ${user.name.split(" ")[0]}` : "Account"}
                </Link>
                <Link href="/cart" onClick={closeMobile} className="underline">
                  Cart ({cartQty})
                </Link>
              </div>
              <a
                href={whatsappHref(WHATSAPP_MESSAGES.general, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center justify-center gap-2 bg-ink px-5 text-xs uppercase tracking-[0.16em] text-ivory"
              >
                <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 2C6.477 2 2 6.477 2 12c0 1.821.487 3.53 1.338 5.011L.216 21.796l4.682-1.162c2.153.581 4.484.876 6.787.876 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
                </svg>
                <span>{phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function MegaFeature({ image, eyebrow, title, body, href, cta }: { image: string; eyebrow: string; title: string; body: string; href: string; cta: string }) {
  return (
    <Link href={href} className="group col-span-5 grid grid-cols-5 gap-5 border-l border-ink/10 pl-8">
      <div className="card-media col-span-3 aspect-[4/5] overflow-hidden bg-stone-soft">
        <img src={image} alt="" width={450} height={560} className="h-full w-full object-cover" />
      </div>
      <div className="col-span-2 flex flex-col justify-end">
        <p className="eyebrow text-brass-deep">{eyebrow}</p>
        <p className="mt-2 font-display text-2xl leading-tight group-hover:text-brass-deep">{title}</p>
        <p className="mt-3 text-sm text-graphite">{body}</p>
        <span className="mt-4 text-xs uppercase tracking-[0.16em] underline">{cta}</span>
      </div>
    </Link>
  );
}
