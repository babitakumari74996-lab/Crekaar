import type { Metadata } from "next";
import { PolicyView } from "@/components/policy-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Returns & Cancellation Policy",
  description: "Returns & Cancellation Policy — Crekaar template awaiting business configuration.",
  alternates: { canonical: "/returns-cancellation-policy" },
};

export default function Page() {
  return <PolicyView slug="returns-cancellation-policy" />;
}
