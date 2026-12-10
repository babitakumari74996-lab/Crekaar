import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/auth-forms";
import { Breadcrumbs } from "@/components/ui";
import { getSessionUser, safeReturnPath } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const [{ returnTo }, user, settings] = await Promise.all([searchParams, getSessionUser(), getSettings()]);
  if (user) redirect(safeReturnPath(returnTo, "/account"));
  const demo = settings.demo_mode === "true";
  return (
    <div className="container-editorial py-10 md:py-16">
      <div className="mx-auto max-w-md">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account", href: "/account" }, { label: "Sign in" }]} />
        <h1 className="mt-6 text-[clamp(2rem,4vw,2.8rem)]">Sign in</h1>
        <p className="mt-2 text-sm text-graphite">Access your orders, saved addresses, enquiries and room configurations.</p>
        <div className="mt-8 border border-ink/10 bg-ivory p-6">
          <LoginForm returnTo={safeReturnPath(returnTo, "/account")} />
        </div>
        {demo ? (
          <div className="mt-4 border border-brass/30 bg-brass/5 p-4 text-xs text-graphite">
            <p className="font-semibold uppercase tracking-[0.14em] text-brass-deep">Demo credentials</p>
            <p className="mt-1">Customer: demo.customer@crekaar.in / Customer@2026</p>
            <p>Admin: admin@crekaar.in / Crekaar@2026 — change these before launch.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
