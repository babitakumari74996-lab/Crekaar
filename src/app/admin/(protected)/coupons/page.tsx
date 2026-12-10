import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RESOURCES, type AdminRecord } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
import { getSettings } from "@/lib/settings";
export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/coupons");
  const rows = await db.select().from(coupons).orderBy(asc(coupons.id));
  return (
    <div>
      <h1 className="font-display text-3xl">Coupons</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">Coupon codes are validated server-side. Enable coupons in Settings before launch.</p>
      <div className="mt-6">
        <ResourceManager resource="coupons" config={RESOURCES.coupons} rows={rows as unknown as AdminRecord[]} />
      </div>
    </div>
  );
}
