import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/forms";
import { getSessionUser, safeReturnPath } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const [{ returnTo }, user, settings] = await Promise.all([searchParams, getSessionUser(), getSettings()]);
  if (user && ["admin", "manager", "staff"].includes(user.role)) redirect(safeReturnPath(returnTo, "/admin/dashboard"));
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <p className="font-display text-2xl tracking-[0.2em]">CREKAAR</p>
        <p className="mt-1 text-[0.6rem] uppercase tracking-[0.24em] text-brass-deep">Admin console</p>
        <h1 className="mt-8 font-display text-3xl">Sign in</h1>
        <p className="mt-2 text-sm text-graphite">Staff access only. Sessions expire after seven days. Every change is audit-logged.</p>
        <div className="mt-6 border border-ink/10 bg-paper p-6">
          <AdminLoginForm demo={settings.demo_mode === "true"} />
        </div>
        <p className="mt-4 text-xs text-graphite/70">
          Customers sign in at <a href="/account/login" className="underline">/account/login</a>. Unauthorised admin access returns
          a redirect to this page or a 403, never a blank screen.
        </p>
      </div>
    </div>
  );
}
