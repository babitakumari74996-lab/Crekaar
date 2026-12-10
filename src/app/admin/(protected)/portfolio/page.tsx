import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { portfolioProjects } from "@/db/schema";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RESOURCES, type AdminRecord } from "@/lib/admin-config";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/portfolio");
  const rows = await db.select().from(portfolioProjects).orderBy(asc(portfolioProjects.sortOrder));
  return (
    <div>
      <h1 className="font-display text-3xl">Portfolio</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">Publish only verified project information. Demo entries remain labelled DEMO until replaced or purged.</p>
      <div className="mt-6">
        <ResourceManager resource="portfolio" config={RESOURCES.portfolio} rows={rows as unknown as AdminRecord[]} />
      </div>
    </div>
  );
}
