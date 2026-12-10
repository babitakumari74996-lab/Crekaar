import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/auth-forms";
import { Breadcrumbs } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Create an account", robots: { index: false, follow: false } };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");
  return (
    <div className="container-editorial py-10 md:py-16">
      <div className="mx-auto max-w-md">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account", href: "/account" }, { label: "Create account" }]} />
        <h1 className="mt-6 text-[clamp(2rem,4vw,2.8rem)]">Create an account</h1>
        <p className="mt-2 text-sm text-graphite">
          Track orders, save addresses and keep custom enquiries in one place. Email verification is AWAITING CONFIGURATION.
        </p>
        <div className="mt-8 border border-ink/10 bg-ivory p-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
