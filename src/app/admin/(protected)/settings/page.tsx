import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { PurgeDemoButton, SettingsForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/auth";
import { paywallStatus } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/settings");
  const rows = await db.select().from(siteSettings).orderBy(asc(siteSettings.group), asc(siteSettings.key));
  const paywall = paywallStatus();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-graphite">
          Contact details, demo mode, commerce configuration and integration status. Blank values mean the feature stays marked
          AWAITING CONFIGURATION on the storefront.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Razorpay</p>
          <p className={paywall.razorpayConfigured ? "mt-1 text-olive" : "mt-1 text-clay"}>{paywall.razorpayConfigured ? "Configured (server)" : "AWAITING CONFIGURATION"}</p>
          <p className="mt-1 text-graphite/70">Public key: {paywall.publicKeyConfigured ? "present" : "missing"}</p>
        </div>
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Webhook secret</p>
          <p className={paywall.webhookConfigured ? "mt-1 text-olive" : "mt-1 text-clay"}>{paywall.webhookConfigured ? "Configured" : "AWAITING CONFIGURATION"}</p>
        </div>
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Signed in as</p>
          <p className="mt-1">{admin.email} ({admin.role})</p>
        </div>
      </div>
      <div className="border border-ink/10 bg-paper p-4">
        <SettingsForm rows={rows.map((r) => ({ key: r.key, value: r.value, label: r.label }))} />
      </div>
      <PurgeDemoButton isAdmin={admin.role === "admin"} />
    </div>
  );
}
