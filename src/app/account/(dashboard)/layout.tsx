import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions/account";
import { Button } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";

const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account#enquiries", label: "Enquiries & consultations" },
  { href: "/account#designs", label: "Saved room designs" },
  { href: "/wishlist", label: "Wishlist" },
];

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/account/login?returnTo=/account");
  return (
    <div className="container-editorial py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <p className="eyebrow text-brass-deep">Your account</p>
          <h1 className="mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)]">{user.name}</h1>
          <p className="text-sm text-graphite">{user.email}{user.phone ? ` · ${user.phone}` : ""}</p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="secondary" size="sm">Sign out</Button>
        </form>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <nav aria-label="Account" className="lg:col-span-3">
          <ul className="space-y-1 border-y border-ink/10 py-3 lg:sticky lg:top-28">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block min-h-11 py-2.5 text-sm text-graphite hover:text-ink hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
            {["admin", "manager", "staff"].includes(user.role) ? (
              <li className="pt-2">
                <Link href="/admin/dashboard" className="block text-xs uppercase tracking-[0.12em] text-brass-deep underline">Open admin</Link>
              </li>
            ) : null}
          </ul>
        </nav>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
