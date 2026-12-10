"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui";

export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Route error", error.digest ?? "no-digest");
  }, [error]);
  return (
    <div className="container-editorial py-24 text-center">
      <p className="eyebrow text-clay">Something went wrong</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,3rem)]">We could not load this page.</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-graphite">
        The error has been logged. You can retry, or reach us on WhatsApp at +91 80900 40088 while we look into it.
      </p>
      {error.digest ? <p className="mt-2 text-xs text-graphite/60">Reference: {error.digest}</p> : null}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">Home</ButtonLink>
        <ButtonLink href="/contact" variant="ghost" className="border border-ink/15">Contact</ButtonLink>
      </div>
    </div>
  );
}
