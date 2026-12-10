"use client";

import { useActionState } from "react";
import { submitReview } from "@/app/actions/shop";
import { Button, Field, Input, Textarea } from "@/components/ui";

export function ReviewForm({ productId, signedIn }: { productId: number; signedIn: boolean }) {
  const [state, action, pending] = useActionState(submitReview, null);
  if (!signedIn) {
    return (
      <p className="border border-dashed border-ink/20 bg-paper p-4 text-sm text-graphite">
        Reviews are open to verified purchases. <a href={`/account/login?returnTo=/product`} className="underline">Sign in</a> to review a piece you have ordered.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-4 border border-ink/10 bg-paper p-5" noValidate>
      <input type="hidden" name="productId" value={productId} />
      <p className="font-display text-xl">Write a review</p>
      <p className="text-xs text-graphite/70">Only verified purchases can be published. Reviews are moderated before appearing.</p>
      <Field label="Rating" htmlFor="rating" required>
        <select id="rating" name="rating" required defaultValue="5" className="min-h-11 w-full border border-ink/20 bg-ivory px-3 text-sm">
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>{r} star{r > 1 ? "s" : ""}</option>
          ))}
        </select>
      </Field>
      <Field label="Title" htmlFor="review-title">
        <Input id="review-title" name="title" maxLength={120} />
      </Field>
      <Field label="Review" htmlFor="review-body" required error={state?.errors?.body}>
        <Textarea id="review-body" name="body" required minLength={10} maxLength={1500} />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Submit review"}</Button>
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
