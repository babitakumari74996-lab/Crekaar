import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RESOURCES, type AdminRecord } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/testimonials");
  const rows = await db.select().from(testimonials).orderBy(asc(testimonials.sortOrder));
  return (
    <div>
      <h1 className="font-display text-3xl">Testimonials</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">Only verified testimonials should be published. Demo entries cannot be marked verified.</p>
      <div className="mt-6">
        <ResourceManager resource="testimonials" config={RESOURCES.testimonials} rows={rows as unknown as AdminRecord[]} />
      </div>
    </div>
  );
}
