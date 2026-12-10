import { desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { policyPages } from "@/db/schema";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RESOURCES, type AdminRecord } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/content");
  const rows = await db.select().from(policyPages).orderBy(desc(policyPages.updatedAt));
  return (
    <div>
      <h1 className="font-display text-3xl">Content & policies</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">Policy pages shown in the footer and at checkout. Template text must remain flagged until approved copy is supplied.</p>
      <div className="mt-6">
        <ResourceManager resource="policies" config={RESOURCES.policies} rows={rows as unknown as AdminRecord[]} />
      </div>
    </div>
  );
}
