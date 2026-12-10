import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Breadcrumbs } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { getSettings, paywallStatus, shippingConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure Crekaar checkout.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [settings, user, paywall] = await Promise.all([getSettings(), getSessionUser(), paywallStatus()]);
  const saved = user
    ? await db.select().from(addresses).where(eq(addresses.userId, user.id)).orderBy(addresses.id)
    : [];
  const config = shippingConfig(settings);

  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brass-deep">Secure checkout</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3rem)]">Checkout</h1>
        </div>
        <p className="text-xs text-graphite/70">
          Policy pages are templates: <Link href="/shipping-policy" className="underline">shipping</Link>,{" "}
          <Link href="/returns-cancellation-policy" className="underline">returns</Link>,{" "}
          <Link href="/terms-and-conditions" className="underline">terms</Link>.
        </p>
      </div>
      <div className="mt-8">
        <CheckoutForm
          razorpayEnabled={paywall.razorpayConfigured}
          codEnabled={settings.cod_enabled === "true"}
          guestAllowed={settings.guest_checkout_enabled === "true"}
          signedIn={Boolean(user)}
          savedAddresses={saved.map((a) => ({
            id: a.id,
            fullName: a.fullName,
            phone: a.phone,
            line1: a.line1,
            line2: a.line2,
            landmark: a.landmark,
            city: a.city,
            state: a.state,
            pincode: a.pincode,
            type: a.type,
          }))}
          shipping={{
            configured: config.configured,
            flatAmount: config.flatAmount,
            freeThreshold: config.freeThreshold,
            taxPercent: config.taxPercent,
            taxConfigured: config.taxConfigured,
            deliveryEstimate: config.deliveryEstimate,
          }}
          demoMode={settings.demo_mode === "true"}
        />
      </div>
    </div>
  );
}
