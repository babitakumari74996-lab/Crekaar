import { asc, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { SettingsForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const KEYS = ["shipping_flat_amount", "free_shipping_threshold", "tax_percent", "delivery_estimate_text", "serviceable_pincodes", "cod_enabled", "guest_checkout_enabled"];

export default async function AdminShippingPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/shipping");
  const rows = await db.select().from(siteSettings).where(inArray(siteSettings.key, KEYS)).orderBy(asc(siteSettings.key));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Shipping &amp; tax</h1>
        <p className="mt-2 max-w-2xl text-sm text-graphite">
          Crekaar has not supplied verified shipping rates, delivery windows or GST treatment for online orders. Leave fields
          blank to keep checkout honest: shipping shows as &ldquo;calculated on confirmation&rdquo; and no delivery promise is made.
        </p>
      </div>
      <div className="border border-ink/10 bg-paper p-4">
        <SettingsForm rows={rows.map((r) => ({ key: r.key, value: r.value, label: r.label }))} submitLabel="Save shipping settings" />
      </div>
      <p className="text-xs text-graphite/70">
        Serviceable pincodes: comma-separated. Blank means all pincodes are accepted while the business configures its network.
      </p>
    </div>
  );
}
