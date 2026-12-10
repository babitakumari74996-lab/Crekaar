import type { Metadata } from "next";
import { PolicyView } from "@/components/policy-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms & Conditions — Crekaar template awaiting business configuration.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function Page() {
  return <PolicyView slug="terms-and-conditions" />;
}
