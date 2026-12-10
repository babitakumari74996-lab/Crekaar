import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Breadcrumbs } from "@/components/ui";
import { getSettings, shippingConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your Crekaar selections before checkout.",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  const settings = await getSettings();
  const config = shippingConfig(settings);
  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)]">Your cart</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">
        Items with configured pricing can be ordered online. Custom or made-to-measure pieces are quoted separately.
      </p>
      <div className="mt-8">
        <CartView
          couponsEnabled={settings.coupons_enabled === "true"}
          demoMode={settings.demo_mode === "true"}
          shippingNote={config.configured ? "Calculated at checkout" : "Awaiting configuration"}
        />
      </div>
    </div>
  );
}
