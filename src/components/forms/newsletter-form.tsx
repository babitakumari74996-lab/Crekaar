"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/shop";
import { Button, Input } from "@/components/ui";

export function NewsletterForm({ source = "footer" }: { source?: string }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="source" value={source} />
      <label htmlFor={`newsletter-${source}`} className="block text-[0.7rem] uppercase tracking-[0.18em] text-graphite">
        Join the Crekaar letter
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={`newsletter-${source}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-describedby={`newsletter-help-${source}`}
          className="min-h-12 flex-1"
        />
        <Button type="submit" disabled={pending} className="whitespace-nowrap">
          {pending ? "Saving…" : "Subscribe"}
        </Button>
      </div>
      <p id={`newsletter-help-${source}`} className="text-xs text-graphite/70">
        Occasional notes on new work and the workshop. Email delivery is AWAITING CONFIGURATION until a provider is connected.
      </p>
      <div aria-live="polite">
        {state ? (
          <p className={state.ok ? "text-xs text-olive" : "text-xs text-clay"} role={state.ok ? "status" : "alert"}>
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
