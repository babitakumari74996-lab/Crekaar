"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink, EmptyState, Input } from "@/components/ui";
import { cartSubtotal, useCart } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { WHATSAPP_MESSAGES } from "@/lib/toast";
import { cn, formatINR, whatsappHref } from "@/lib/utils";

type SearchResult = { id: number; name: string; slug: string; price: string | null; pricingOnRequest: boolean; isDemo: boolean; image: string | null };
type ToastItem = { id: number; message: string; tone: "success" | "error" | "info" };

const POPULAR = [
  { label: "Living Room", href: "/shop/living-room" },
  { label: "Sofas", href: "/shop/sofas" },
  { label: "Modular Kitchens", href: "/shop/modular-kitchens" },
  { label: "Beds", href: "/shop/beds" },
];

export function GlobalChrome({ whatsappNumber, phoneDisplay }: { whatsappNumber: string; phoneDisplay: string }) {
  const cartOpen = useCart((s) => s.cartOpen);
  const setCartOpen = useCart((s) => s.setCartOpen);
  const searchOpen = useCart((s) => s.searchOpen);
  const setSearchOpen = useCart((s) => s.setSearchOpen);
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const removeLine = useCart((s) => s.removeLine);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [showTop, setShowTop] = useState(false);
  const [cookieOk, setCookieOk] = useState(true);
  const analyticsEnabled = Boolean(process.env.NEXT_PUBLIC_ANALYTICS_ID);
  const subtotal = cartSubtotal(lines);

  const closeCart = useCallback(() => setCartOpen(false), [setCartOpen]);
  const closeSearch = useCallback(() => setSearchOpen(false), [setSearchOpen]);
  const cartRef = useFocusTrap<HTMLDivElement>(cartOpen, closeCart);
  const searchRef = useFocusTrap<HTMLDivElement>(searchOpen, closeSearch);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<ToastItem>).detail;
      setToasts((prev) => [...prev.slice(-2), detail]);
      window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== detail.id)), 4200);
    }
    window.addEventListener("crekaar:toast", onToast);
    return () => window.removeEventListener("crekaar:toast", onToast);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    setCookieOk(window.localStorage.getItem("crekaar-cookie-consent") === "1");
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed right-4 top-24 z-[95] flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto border px-4 py-3 text-sm shadow-lg",
              t.tone === "error" ? "border-clay/40 bg-clay text-white" : t.tone === "success" ? "border-olive/40 bg-olive text-white" : "border-ink bg-ink text-ivory",
            )}
          >
            {t.message}
          </div>
        ))}
      </div>

      {cartOpen ? (
        <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-sm" onClick={closeCart} aria-hidden />
          <div ref={cartRef} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <div>
                <p className="eyebrow text-brass-deep">Your selection</p>
                <p className="font-display text-xl">Cart ({lines.length})</p>
              </div>
              <button type="button" onClick={closeCart} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center border border-ink/15 text-lg">
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <EmptyState
                  title="Your cart is quiet"
                  body="Add a ready-to-order piece, or start a custom enquiry for something made to measure."
                  action={
                    <>
                      <ButtonLink href="/shop" size="sm">Shop furniture</ButtonLink>
                      <ButtonLink href="/custom-designs" size="sm" variant="secondary">Custom designs</ButtonLink>
                    </>
                  }
                />
              ) : (
                <ul className="space-y-4">
                  {lines.map((line) => (
                    <li key={line.key} className="flex gap-3 border-b border-ink/10 pb-4">
                      {line.imageUrl ? (
                        <img src={line.imageUrl} alt={line.name} width={96} height={120} className="h-24 w-20 shrink-0 object-cover" />
                      ) : (
                        <div className="h-24 w-20 shrink-0 bg-stone-soft" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/product/${line.slug}`} onClick={closeCart} className="text-sm font-medium hover:underline">
                            {line.name}
                          </Link>
                          <button type="button" onClick={() => removeLine(line.key)} className="text-[0.65rem] uppercase tracking-[0.1em] text-graphite/70 underline" aria-label={`Remove ${line.name}`}>
                            Remove
                          </button>
                        </div>
                        {line.variantName ? <p className="mt-0.5 text-xs text-graphite/70">{line.variantName}</p> : null}
                        {line.isDemo ? <p className="mt-1 text-[0.6rem] uppercase tracking-[0.14em] text-clay">Demo item</p> : null}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-ink/20">
                            <button type="button" onClick={() => setQuantity(line.key, line.quantity - 1)} className="h-9 w-9 text-sm" aria-label={`Decrease quantity of ${line.name}`}>−</button>
                            <span className="w-8 text-center text-sm tabular-nums">{line.quantity}</span>
                            <button type="button" onClick={() => setQuantity(line.key, line.quantity + 1)} className="h-9 w-9 text-sm" aria-label={`Increase quantity of ${line.name}`}>+</button>
                          </div>
                          <span className="text-sm tabular-nums">{formatINR(line.unitPrice * line.quantity)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {lines.length ? (
              <div className="space-y-3 border-t border-ink/10 px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-graphite">Subtotal</span>
                  <span className="font-medium tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <p className="text-[0.68rem] text-graphite/70">Shipping and tax are calculated at checkout once configured. Prices shown are demo placeholders while demo mode is on.</p>
                <ButtonLink href="/checkout" onClick={closeCart} className="w-full">Checkout</ButtonLink>
                <ButtonLink href="/cart" onClick={closeCart} variant="secondary" className="w-full">View cart</ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {searchOpen ? <SearchOverlay ref={searchRef} onClose={closeSearch} /> : null}

      <a
        href={whatsappHref(WHATSAPP_MESSAGES.general, whatsappNumber)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with Crekaar on WhatsApp at ${phoneDisplay}`}
        className="fixed bottom-10 right-4 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] shadow-xl transition hover:bg-[#1DB954] hover:shadow-[0_0_20px_rgba(37,211,102,0.4)]"
      >
        <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="12" fill="#25D366" />
          <path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.4-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.1.2 2.1 3.3 5.2 4.5 2.6 1 3.1.8 3.7.8.6-.1 1.8-.8 2-1.5.3-.7.3-1.4.2-1.5 0-.2-.2-.3-.4-.4ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" fill="white" />
        </svg>
      </a>

      {showTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-5 left-4 z-40 flex h-11 w-11 items-center justify-center border border-ink/20 bg-ivory/95 text-sm shadow-md backdrop-blur hover:border-ink"
        >
          ↑
        </button>
      ) : null}

      {analyticsEnabled && !cookieOk ? (
        <div className="fixed bottom-0 left-0 right-0 z-[70] border-t border-ink/15 bg-ivory px-4 py-3 shadow-[0_-8px_30px_rgba(30,30,28,0.08)]">
          <div className="container-editorial flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-2xl text-xs text-graphite">
              We use privacy-respecting analytics to understand which pages are useful. No advertising cookies are set. Read the{" "}
              <Link href="/privacy-policy" className="underline">privacy policy</Link>.
            </p>
            <Button
              size="sm"
              onClick={() => {
                window.localStorage.setItem("crekaar-cookie-consent", "1");
                setCookieOk(true);
              }}
            >
              Understood
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function SearchOverlay({ ref, onClose }: { ref: React.RefObject<HTMLDivElement | null>; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecent(JSON.parse(window.localStorage.getItem("crekaar-recent-searches") || "[]") as string[]);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        const data = (await res.json()) as { items?: SearchResult[] };
        setResults(data.items ?? []);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  function remember(term: string) {
    if (!term.trim()) return;
    const next = [term.trim(), ...recent.filter((r) => r !== term.trim())].slice(0, 5);
    setRecent(next);
    window.localStorage.setItem("crekaar-recent-searches", JSON.stringify(next));
  }

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Search the catalogue">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div ref={ref} className="relative mx-auto mt-0 w-full max-w-3xl bg-ivory p-5 shadow-2xl sm:mt-[8vh] sm:p-8">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-brass-deep">Search</p>
          <button type="button" onClick={onClose} aria-label="Close search" className="flex h-11 w-11 items-center justify-center border border-ink/15 text-lg">×</button>
        </div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            remember(query);
            window.location.href = `/shop?q=${encodeURIComponent(query.trim())}`;
          }}
          className="mt-4 flex gap-2"
        >
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <Input
            id="site-search"
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sofa, wardrobe, modular kitchen…"
            autoComplete="off"
          />
          <Button type="submit">Search</Button>
        </form>
        <div className="mt-5 max-h-[50vh] overflow-y-auto">
          {loading ? <p className="text-sm text-graphite" aria-live="polite">Searching…</p> : null}
          {!loading && query.trim().length >= 2 && results.length === 0 ? (
            <div>
              <p className="text-sm text-graphite">No products match “{query}”.</p>
              <p className="mt-3 text-xs uppercase tracking-[0.14em] text-graphite/60">Popular categories</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <Link key={p.href} href={p.href} onClick={onClose} className="border border-ink/15 px-3 py-2 text-xs hover:border-ink">{p.label}</Link>
                ))}
              </div>
            </div>
          ) : null}
          {results.length ? (
            <ul className="divide-y divide-ink/10">
              {results.map((r) => (
                <li key={r.id}>
                  <Link href={`/product/${r.slug}`} onClick={() => { remember(query); onClose(); }} className="flex items-center gap-3 py-3 hover:bg-paper">
                    {r.image ? <img src={r.image} alt={r.name} width={56} height={70} className="h-16 w-12 object-cover" /> : <div className="h-16 w-12 bg-stone-soft" />}
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{r.name}</span>
                      <span className="text-xs text-graphite/70">{r.pricingOnRequest ? "Pricing on request" : formatINR(r.price)}</span>
                    </span>
                    <span className="text-xs text-brass-deep">View →</span>
                  </Link>
                </li>
              ))}
              <li className="pt-3">
                <Link href={`/shop?q=${encodeURIComponent(query.trim())}`} onClick={() => remember(query)} className="text-xs uppercase tracking-[0.14em] underline">
                  See all results for “{query}”
                </Link>
              </li>
            </ul>
          ) : null}
          {!query ? (
            <div className="space-y-5">
              {recent.length ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-graphite/60">Recent searches</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recent.map((r) => (
                      <button key={r} type="button" onClick={() => setQuery(r)} className="border border-ink/15 px-3 py-2 text-xs hover:border-ink">{r}</button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-graphite/60">Popular categories</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {POPULAR.map((p) => (
                    <Link key={p.href} href={p.href} onClick={onClose} className="border border-ink/15 px-3 py-2 text-xs hover:border-ink">{p.label}</Link>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
