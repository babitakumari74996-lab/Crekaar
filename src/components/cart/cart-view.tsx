"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { validateCouponAction } from "@/app/actions/checkout";
import { Badge, Button, ButtonLink, EmptyState, Input } from "@/components/ui";
import { cartSubtotal, useCart } from "@/lib/store";
import { toast } from "@/lib/toast";
import { formatINR } from "@/lib/utils";

export function CartView({ couponsEnabled, demoMode, shippingNote }: { couponsEnabled: boolean; demoMode: boolean; shippingNote: string }) {
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const removeLine = useCart((s) => s.removeLine);
  const clearCart = useCart((s) => s.clearCart);
  const [confirmClear, setConfirmClear] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponState, setCouponState] = useState<{ ok: boolean; message: string } | null>(null);
  const subtotal = cartSubtotal(lines);

  if (!lines.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        body="Pieces with configured pricing can be ordered here. Custom furniture and modular work starts with a quote instead."
        action={
          <>
            <ButtonLink href="/shop">Browse the catalogue</ButtonLink>
            <ButtonLink href="/custom-designs" variant="secondary">Start a custom enquiry</ButtonLink>
          </>
        }
      />
    );
  }

  async function applyCoupon() {
    const result = await validateCouponAction(coupon, subtotal);
    setCouponState({ ok: Boolean(result?.ok), message: result?.message ?? "Coupon could not be validated." });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {lines.map((line) => (
            <li key={line.key} className="flex flex-col gap-4 py-5 sm:flex-row">
              {line.imageUrl ? (
                <img src={line.imageUrl} alt={line.name} width={120} height={150} className="h-36 w-28 shrink-0 object-cover" />
              ) : (
                <div className="h-36 w-28 shrink-0 bg-stone-soft" />
              )}
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link href={`/product/${line.slug}`} className="font-display text-xl hover:text-brass-deep">{line.name}</Link>
                      {line.variantName ? <p className="text-xs text-graphite/70">{line.variantName}</p> : null}
                      <div className="mt-1 flex items-center gap-2">
                        {line.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
                        {line.stock !== null && line.quantity >= line.stock ? <Badge tone="brass">Max available</Badge> : null}
                      </div>
                    </div>
                    <p className="text-sm tabular-nums">{formatINR(line.unitPrice * line.quantity)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="flex items-center border border-ink/20">
                    <button type="button" onClick={() => setQuantity(line.key, line.quantity - 1)} className="h-11 w-11" aria-label={`Decrease ${line.name} quantity`}>−</button>
                    <span className="w-9 text-center text-sm tabular-nums" aria-live="polite">{line.quantity}</span>
                    <button type="button" onClick={() => setQuantity(line.key, line.quantity + 1)} className="h-11 w-11" aria-label={`Increase ${line.name} quantity`}>+</button>
                  </div>
                  <button type="button" onClick={() => { removeLine(line.key); toast("Removed from cart.", "success"); }} className="text-xs uppercase tracking-[0.12em] text-graphite underline">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink href="/shop" variant="secondary" size="sm">Continue shopping</ButtonLink>
          {confirmClear ? (
            <span className="flex items-center gap-2 text-xs">
              Clear the whole cart?
              <Button size="sm" variant="danger" onClick={() => { clearCart(); setConfirmClear(false); toast("Cart cleared.", "success"); }}>Yes, clear</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>Cancel</Button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="text-xs uppercase tracking-[0.12em] text-graphite underline">Clear cart</button>
          )}
        </div>

        <div className="mt-8 border border-ink/10 bg-paper p-4">
          <label htmlFor="coupon" className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-graphite">Coupon code</label>
          <div className="mt-2 flex gap-2">
            <Input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder={couponsEnabled ? "Enter code" : "Coupons are not enabled"} disabled={!couponsEnabled} />
            <Button onClick={applyCoupon} disabled={!couponsEnabled || !coupon.trim()} variant="secondary">Apply</Button>
          </div>
          {!couponsEnabled ? (
            <p className="mt-2 text-xs text-brass-deep">Coupons are AWAITING CONFIGURATION. Enable them in Admin → Coupons and Admin → Settings.</p>
          ) : couponState ? (
            <p className={couponState.ok ? "mt-2 text-xs text-olive" : "mt-2 text-xs text-clay"} role="status">{couponState.message}</p>
          ) : null}
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-ink/10 bg-paper p-5 lg:sticky lg:top-28">
          <p className="eyebrow text-brass-deep">Order summary</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd className="tabular-nums">{formatINR(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">Shipping</dt><dd className="text-right text-xs">{shippingNote}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">GST</dt><dd className="text-right text-xs">Calculated at checkout if configured</dd></div>
          </dl>
          <div className="mt-4 border-t border-ink/10 pt-3 text-base">
            <div className="flex justify-between font-medium"><span>Estimated total</span><span className="tabular-nums">{formatINR(subtotal)}</span></div>
          </div>
          <ButtonLink href="/checkout" className="mt-4 w-full" size="lg">Checkout</ButtonLink>
          <p className="mt-3 text-xs text-graphite/70">
            Quantity is limited to configured stock. If stock data is not configured, availability is confirmed with you before dispatch.
          </p>
          {demoMode ? <p className="mt-3 text-xs text-clay">Demo mode: prices and stock are placeholders and replaceable in Admin.</p> : null}
        </div>
      </aside>
    </div>
  );
}
