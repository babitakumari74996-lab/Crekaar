import type { Metadata } from "next";
import { PolicyView } from "@/components/policy-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy — Crekaar template awaiting business configuration.",
  alternates: { canonical: "/privacy-policy" },
};

export default function Page() {
  return <PolicyView slug="privacy-policy" />;
}
