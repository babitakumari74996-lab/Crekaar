import type { Metadata } from "next";
import { PolicyView } from "@/components/policy-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Shipping Policy — Crekaar template awaiting business configuration.",
  alternates: { canonical: "/shipping-policy" },
};

export default function Page() {
  return <PolicyView slug="shipping-policy" />;
}
