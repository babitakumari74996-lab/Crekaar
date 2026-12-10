import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { adminLogoutAction } from "@/app/actions/admin";
import { Button } from "@/components/ui";
import { ADMIN_NAV } from "@/lib/content";
import { requireAdmin } from "@/lib/auth";

export default async function AdminProtectedLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login?returnTo=/admin/dashboard");
  return (
    <div>
      <div className="border-b border-ink/10 bg-ink text-ivory">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="font-display text-lg tracking-[0.2em]">CREKAAR</Link>
            <span className="border border-ivory/30 px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.16em]">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-ivory/70">{admin.name} · {admin.role}</span>
            <Link href="/" className="underline">View site</Link>
            <form action={adminLogoutAction}><Button type="submit" size="sm" variant="secondary" className="border-ivory/40 text-ivory hover:bg-ivory/10">Sign out</Button></form>
          </div>
        </div>
      </div>
      <div className="container-editorial grid gap-8 py-8 lg:grid-cols-12">
        <nav aria-label="Admin" className="lg:col-span-3">
          <ul className="flex flex-wrap gap-1 lg:sticky lg:top-6 lg:block lg:space-y-0.5">
            {ADMIN_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block min-h-10 rounded-sm px-3 py-2 text-sm text-graphite hover:bg-paper hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
