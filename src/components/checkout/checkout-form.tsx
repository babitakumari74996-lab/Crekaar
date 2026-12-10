"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState } from "react";
import { placeOrderAction } from "@/app/actions/checkout";
import { Badge, Button, ButtonLink, Field, Input, Select, Textarea } from "@/components/ui";
import type { PaymentHandoff } from "@/lib/action-state";
import { useCart } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn, formatINR, INDIAN_STATES } from "@/lib/utils";

type SavedAddress = {
  id: number;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  type: string;
};

type Props = {
  razorpayEnabled: boolean;
  codEnabled: boolean;
  guestAllowed: boolean;
  signedIn: boolean;
  savedAddresses: SavedAddress[];
  shipping: { configured: boolean; flatAmount: number | null; freeThreshold: number | null; taxPercent: number | null; taxConfigured: boolean; deliveryEstimate: string | null };
  demoMode: boolean;
};

const STEPS = ["Contact", "Address", "Payment", "Review"];

export function CheckoutForm({ razorpayEnabled, codEnabled, guestAllowed, signedIn, savedAddresses, shipping, demoMode }: Props) {
  const router = useRouter();
  const cartLines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clearCart);
  const [buyNow, setBuyNow] = useState<ReturnType<typeof useCart.getState>["lines"]>([]);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [state, action, pending] = useActionState(placeOrderAction, null);
  const [idempotencyKey] = useState(() => `ck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    addressType: "home",
    saveAddress: signedIn,
    notes: "",
    deliveryMethod: "standard",
    paymentMethod: razorpayEnabled ? "razorpay" : "cod",
    terms: false,
    couponCode: "",
  });

  useEffect(() => {
    const raw = window.sessionStorage.getItem("crekaar-buy-now");
    if (raw) {
      try {
        const line = JSON.parse(raw) as ReturnType<typeof useCart.getState>["lines"][number];
        setBuyNow([line]);
        window.sessionStorage.removeItem("crekaar-buy-now");
      } catch {
        /* ignore malformed */
      }
    }
  }, []);

  const lines = buyNow.length ? buyNow : cartLines;
  const subtotal = useMemo(() => lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0), [lines]);
  const [discount, setDiscount] = useState(0);
  const shippingAmount = shipping.flatAmount !== null ? (shipping.freeThreshold !== null && subtotal - discount >= shipping.freeThreshold ? 0 : shipping.flatAmount) : 0;
  const taxAmount = shipping.taxPercent !== null ? Math.round(((subtotal - discount) * shipping.taxPercent) / 100) : 0;
  const total = Math.max(0, subtotal - discount + shippingAmount + taxAmount);
  const payOnlineAvailable = razorpayEnabled;
  const codAvailable = codEnabled;

  useEffect(() => {
    if (!state) return;
    if (state.payment) {
      void openRazorpay(state.payment);
    } else if (state.redirectTo) {
      clearCart();
      window.sessionStorage.removeItem("crekaar-buy-now");
      router.push(state.redirectTo);
    }
    if (!state.ok) {
      setProcessing(false);
      toast(state.message, "error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function openRazorpay(payment: PaymentHandoff) {
    setProcessing(true);
    try {
      if (!document.getElementById("razorpay-sdk")) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.id = "razorpay-sdk";
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Razorpay checkout could not load"));
          document.body.appendChild(script);
        });
      }
      const RazorpayCtor = (window as unknown as { Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: (payload: unknown) => void) => void } }).Razorpay;
      if (!RazorpayCtor) throw new Error("Razorpay is unavailable in this browser");
      const rzp = new RazorpayCtor({
        key: payment.keyId,
        amount: payment.amount,
        currency: payment.currency,
        name: "Crekaar Interiors & Architects",
        description: `Order ${payment.orderNumber}`,
        order_id: payment.razorpayOrderId,
        prefill: { name: payment.customerName, email: payment.email, contact: payment.phone },
        theme: { color: "#9A7B4F" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const res = await fetch("/api/checkout/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const data = (await res.json()) as { ok: boolean; orderNumber?: string | null; error?: { message?: string } };
          if (data.ok && data.orderNumber) {
            clearCart();
            toast("Payment verified. Order confirmed.", "success");
            router.push(`/checkout/success/${data.orderNumber}`);
          } else {
            setProcessing(false);
            toast(data.error?.message ?? "We could not verify the payment. No order was confirmed.", "error");
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast("Payment window closed. Your order is held as awaiting payment — you can retry.", "info");
          },
        },
      });
      rzp.on("payment.failed", () => {
        setProcessing(false);
        toast("Payment failed. No money was captured — please retry or choose another method.", "error");
      });
      rzp.open();
    } catch (error) {
      setProcessing(false);
      toast(error instanceof Error ? error.message : "Payment could not start.", "error");
    }
  }

  function update(key: keyof typeof form, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function applySaved(address: SavedAddress) {
    setForm((prev) => ({
      ...prev,
      customerName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 ?? "",
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      addressType: address.type,
    }));
  }

  function validateStep(current: number) {
    const next: Record<string, string> = {};
    if (current === 0) {
      if (form.customerName.trim().length < 2) next.customerName = "Enter your full name";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email";
      if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").replace(/^91/, ""))) next.phone = "Enter a valid 10-digit Indian mobile number";
    }
    if (current === 1) {
      if (form.line1.trim().length < 5) next.line1 = "Address is too short";
      if (form.city.trim().length < 2) next.city = "Enter your city";
      if (!INDIAN_STATES.includes(form.state)) next.state = "Select a state";
      if (!/^\d{6}$/.test(form.pincode)) next.pincode = "Enter a valid 6-digit pincode";
    }
    if (current === 2) {
      if (!form.paymentMethod) next.paymentMethod = "Select a payment method";
      if (form.paymentMethod === "razorpay" && !payOnlineAvailable) next.paymentMethod = "Online payment is AWAITING CONFIGURATION";
      if (form.paymentMethod === "cod" && !codAvailable) next.paymentMethod = "Cash on Delivery is not enabled";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!lines.length) {
    return (
      <div className="border border-dashed border-ink/20 bg-paper p-12 text-center">
        <p className="font-display text-2xl">Your cart is empty</p>
        <p className="mt-2 text-sm text-graphite">Add a ready-to-order piece before checking out, or start a custom enquiry.</p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink href="/shop" size="sm">Shop furniture</ButtonLink>
          <ButtonLink href="/custom-designs" size="sm" variant="secondary">Custom designs</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ol className="mb-8 flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.12em]">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span className={cn("flex h-6 w-6 items-center justify-center rounded-full border", i === step ? "border-ink bg-ink text-ivory" : i < step ? "border-olive text-olive" : "border-ink/25 text-graphite/60")}>
                {i < step ? "✓" : i + 1}
              </span>
              <span className={i === step ? "text-ink" : "text-graphite/60"}>{label}</span>
              {i < STEPS.length - 1 ? <span aria-hidden className="mx-1 text-ink/25">—</span> : null}
            </li>
          ))}
        </ol>

        <form action={action} className="space-y-6" noValidate>
          <input type="hidden" name="items" value={JSON.stringify(lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })))} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
          <input type="hidden" name="customerName" value={form.customerName} />
          <input type="hidden" name="email" value={form.email} />
          <input type="hidden" name="phone" value={form.phone} />
          <input type="hidden" name="line1" value={form.line1} />
          <input type="hidden" name="line2" value={form.line2} />
          <input type="hidden" name="landmark" value={form.landmark} />
          <input type="hidden" name="city" value={form.city} />
          <input type="hidden" name="state" value={form.state} />
          <input type="hidden" name="pincode" value={form.pincode} />
          <input type="hidden" name="addressType" value={form.addressType} />
          <input type="hidden" name="notes" value={form.notes} />
          <input type="hidden" name="deliveryMethod" value={form.deliveryMethod} />
          <input type="hidden" name="paymentMethod" value={form.paymentMethod} />
          <input type="hidden" name="couponCode" value={form.couponCode} />
          <input type="hidden" name="terms" value={form.terms ? "on" : ""} />
          {form.saveAddress ? <input type="hidden" name="saveAddress" value="on" /> : null}

          <section hidden={step !== 0} aria-labelledby="step-contact">
            <h2 id="step-contact" className="font-display text-2xl">Contact</h2>
            {!signedIn ? (
              <p className="mt-2 text-sm text-graphite">
                {guestAllowed ? "Checking out as a guest. " : "You need an account for checkout on this store. "}
                <Link href="/account/login?returnTo=/checkout" className="underline">Sign in</Link> to use saved addresses and order history.
              </p>
            ) : null}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="customerName" required error={errors.customerName ?? state?.errors?.customerName}>
                <Input id="customerName" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} autoComplete="name" required />
              </Field>
              <Field label="Phone" htmlFor="phone" required hint="Indian mobile, 10 digits" error={errors.phone ?? state?.errors?.phone}>
                <Input id="phone" inputMode="numeric" value={form.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" required />
              </Field>
              <Field label="Email" htmlFor="email" required className="sm:col-span-2" error={errors.email ?? state?.errors?.email}>
                <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" required />
              </Field>
            </div>
          </section>

          <section hidden={step !== 1} aria-labelledby="step-address">
            <h2 id="step-address" className="font-display text-2xl">Shipping address</h2>
            {savedAddresses.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {savedAddresses.map((address) => (
                  <button key={address.id} type="button" onClick={() => applySaved(address)} className="border border-ink/20 px-3 py-2 text-left text-xs hover:border-ink">
                    <span className="block font-medium">{address.fullName}</span>
                    <span className="block text-graphite/70">{address.line1}, {address.city} {address.pincode}</span>
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Address line 1" htmlFor="line1" required className="sm:col-span-2" error={errors.line1 ?? state?.errors?.line1}>
                <Input id="line1" value={form.line1} onChange={(e) => update("line1", e.target.value)} autoComplete="address-line1" required />
              </Field>
              <Field label="Address line 2" htmlFor="line2">
                <Input id="line2" value={form.line2} onChange={(e) => update("line2", e.target.value)} autoComplete="address-line2" />
              </Field>
              <Field label="Landmark" htmlFor="landmark">
                <Input id="landmark" value={form.landmark} onChange={(e) => update("landmark", e.target.value)} />
              </Field>
              <Field label="City" htmlFor="city" required error={errors.city ?? state?.errors?.city}>
                <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} autoComplete="address-level2" required />
              </Field>
              <Field label="Pincode" htmlFor="pincode" required error={errors.pincode ?? state?.errors?.pincode}>
                <Input id="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))} autoComplete="postal-code" required />
              </Field>
              <Field label="State" htmlFor="state" required error={errors.state ?? state?.errors?.state}>
                <Select id="state" value={form.state} onChange={(e) => update("state", e.target.value)}>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Address type" htmlFor="addressType">
                <Select id="addressType" value={form.addressType} onChange={(e) => update("addressType", e.target.value)}>
                  <option value="home">Home</option>
                  <option value="office">Office</option>
                  <option value="other">Other</option>
                </Select>
              </Field>
              <Field label="Delivery instructions" htmlFor="notes" className="sm:col-span-2">
                <Textarea id="notes" value={form.notes} onChange={(e) => update("notes", e.target.value)} maxLength={500} />
              </Field>
              {signedIn ? (
                <label className="flex min-h-11 items-center gap-2 text-sm text-graphite sm:col-span-2">
                  <input type="checkbox" checked={form.saveAddress} onChange={(e) => update("saveAddress", e.target.checked)} className="h-4 w-4 accent-[var(--color-brass-deep)]" />
                  Save this address to my account
                </label>
              ) : null}
            </div>
          </section>

          <section hidden={step !== 2} aria-labelledby="step-payment">
            <h2 id="step-payment" className="font-display text-2xl">Payment</h2>
            <div className="mt-4 space-y-3">
              <label className={cn("flex items-start gap-3 border p-4", form.paymentMethod === "razorpay" ? "border-ink bg-paper" : "border-ink/20")}>
                <input type="radio" name="payment" value="razorpay" checked={form.paymentMethod === "razorpay"} onChange={() => update("paymentMethod", "razorpay")} disabled={!payOnlineAvailable} className="mt-1 accent-[var(--color-brass-deep)]" />
                <span>
                  <span className="block text-sm font-medium">Pay online — Razorpay</span>
                  <span className="mt-0.5 block text-xs text-graphite">Card, UPI, netbanking. Payment is verified on the server before your order is confirmed.</span>
                  {!payOnlineAvailable ? <span className="mt-2 inline-block text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-brass-deep">Awaiting configuration — server keys missing</span> : null}
                </span>
              </label>
              <label className={cn("flex items-start gap-3 border p-4", form.paymentMethod === "cod" ? "border-ink bg-paper" : "border-ink/20")}>
                <input type="radio" name="payment" value="cod" checked={form.paymentMethod === "cod"} onChange={() => update("paymentMethod", "cod")} disabled={!codAvailable} className="mt-1 accent-[var(--color-brass-deep)]" />
                <span>
                  <span className="block text-sm font-medium">Cash on Delivery / Enquiry</span>
                  <span className="mt-0.5 block text-xs text-graphite">Our team contacts you to confirm the order, delivery and payment arrangement. No online payment is taken.</span>
                  {!codAvailable ? <span className="mt-2 inline-block text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-brass-deep">Disabled in site settings</span> : null}
                </span>
              </label>
            </div>
            {errors.paymentMethod || state?.errors?.payment ? (
              <p role="alert" className="mt-3 border border-clay/30 bg-clay/5 p-3 text-sm text-clay">
                {errors.paymentMethod || state?.errors?.payment}
              </p>
            ) : null}
            <div className="mt-5 border border-ink/10 bg-paper p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-graphite/70">Delivery</p>
              <p className="mt-1 text-sm text-graphite">
                {shipping.deliveryEstimate
                  ? shipping.deliveryEstimate
                  : "Delivery timing is AWAITING BUSINESS CONFIGURATION. We will confirm scheduling with you — no delivery date is promised at checkout."}
              </p>
            </div>
          </section>

          <section hidden={step !== 3} aria-labelledby="step-review">
            <h2 id="step-review" className="font-display text-2xl">Review &amp; place order</h2>
            <div className="mt-4 space-y-3 border border-ink/10 bg-paper p-4 text-sm">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.12em] text-graphite/60">Contact</p>
                <p>{form.customerName} · {form.phone} · {form.email}</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.12em] text-graphite/60">Ship to</p>
                <p>{form.line1}{form.line2 ? `, ${form.line2}` : ""}, {form.city}, {form.state} {form.pincode}</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.12em] text-graphite/60">Payment</p>
                <p>{form.paymentMethod === "razorpay" ? "Razorpay (server-verified)" : "Cash on Delivery / Enquiry"}</p>
              </div>
              <button type="button" onClick={() => setStep(0)} className="text-xs uppercase tracking-[0.12em] underline">Edit details</button>
            </div>
            <label className="mt-5 flex items-start gap-3 text-sm text-graphite">
              <input type="checkbox" checked={form.terms} onChange={(e) => update("terms", e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--color-brass-deep)]" required />
              <span>
                I accept the{" "}
                <Link href="/terms-and-conditions" className="underline">terms and conditions</Link>,{" "}
                <Link href="/shipping-policy" className="underline">shipping policy</Link> and{" "}
                <Link href="/returns-cancellation-policy" className="underline">returns &amp; cancellation policy</Link>. These policy pages are templates awaiting business configuration.
              </span>
            </label>
            {(errors.terms || state?.errors?.terms) ? <p role="alert" className="mt-2 text-sm text-clay">Please accept the terms to continue.</p> : null}
            {state && !state.ok ? <p role="alert" className="mt-3 border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p> : null}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={pending || processing || !form.terms}>
              {pending || processing ? "Placing order…" : form.paymentMethod === "razorpay" ? `Pay ${formatINR(total)} securely` : "Place order"}
            </Button>
            <p className="mt-2 text-center text-xs text-graphite/70">Your order is confirmed only after server-side payment verification or COD confirmation.</p>
          </section>

          <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
            <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="border border-ink/15">
              ← Back
            </Button>
            {step < 3 ? (
              <Button type="button" onClick={nextStep}>Continue →</Button>
            ) : null}
          </div>
        </form>
      </div>

      <aside className="lg:col-span-5">
        <div className="border border-ink/10 bg-paper p-5 lg:sticky lg:top-28">
          <p className="eyebrow text-brass-deep">Order summary</p>
          <ul className="mt-4 space-y-3">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-3 border-b border-ink/10 pb-3">
                {line.imageUrl ? <img src={line.imageUrl} alt={line.name} width={64} height={80} className="h-20 w-16 object-cover" /> : <div className="h-20 w-16 bg-stone-soft" />}
                <div className="flex-1">
                  <p className="text-sm font-medium">{line.name}</p>
                  {line.variantName ? <p className="text-xs text-graphite/70">{line.variantName}</p> : null}
                  <p className="text-xs text-graphite/70">Qty {line.quantity}</p>
                  {line.isDemo ? <Badge tone="clay" className="mt-1">DEMO</Badge> : null}
                </div>
                <p className="text-sm tabular-nums">{formatINR(line.unitPrice * line.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-graphite">Subtotal</span><span className="tabular-nums">{formatINR(subtotal)}</span></div>
            {discount ? <div className="flex justify-between text-olive"><span>Discount</span><span className="tabular-nums">−{formatINR(discount)}</span></div> : null}
            <div className="flex justify-between"><span className="text-graphite">Shipping</span><span className="tabular-nums">{shippingAmount ? formatINR(shippingAmount) : "Calculated on confirmation"}</span></div>
            <div className="flex justify-between"><span className="text-graphite">GST</span><span className="tabular-nums">{shipping.taxConfigured ? formatINR(taxAmount) : "Not configured"}</span></div>
            <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-medium"><span>Total</span><span className="tabular-nums">{formatINR(total)}</span></div>
          </div>
          {shipping.configured ? null : (
            <p className="mt-3 text-[0.66rem] uppercase tracking-[0.1em] text-brass-deep">Shipping &amp; tax awaiting configuration</p>
          )}
          {demoMode ? <p className="mt-3 text-xs text-clay">Demo catalogue: prices and stock are placeholders.</p> : null}
          <p className="mt-4 text-[0.65rem] text-graphite/60">Need help? WhatsApp +91 80900 40088. Monday closed · Tuesday–Sunday, 10:00 AM – 8:00 PM.</p>
        </div>
      </aside>
      {/* Coupon placeholder: coupons disabled until configured in Admin → Coupons */}
      <span className="sr-only">{discount}</span>
    </div>
  );
}
