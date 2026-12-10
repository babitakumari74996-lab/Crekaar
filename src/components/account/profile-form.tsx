"use client";

import { useActionState } from "react";
import { requestAccountDeletionAction, updateProfileAction } from "@/app/actions/account";
import { Button, Field, Input } from "@/components/ui";

export function ProfileForm({ name, phone, email }: { name: string; phone: string | null; email: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, null);
  const [deleteState, deleteAction, deletePending] = useActionState(requestAccountDeletionAction, null);

  return (
    <div className="space-y-8">
      <form action={action} className="max-w-md space-y-4 border border-ink/10 bg-paper p-5" noValidate>
        <h2 className="font-display text-xl">Your details</h2>
        <Field label="Full name" htmlFor="profile-name" required error={state?.errors?.name}>
          <Input id="profile-name" name="name" defaultValue={name} required />
        </Field>
        <Field label="Phone" htmlFor="profile-phone" error={state?.errors?.phone}>
          <Input id="profile-phone" name="phone" defaultValue={phone ?? ""} inputMode="numeric" />
        </Field>
        <Field label="Email" htmlFor="profile-email" hint="Email changes are completed by the Crekaar team while email verification is AWAITING CONFIGURATION.">
          <Input id="profile-email" defaultValue={email} disabled />
        </Field>
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
        {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
      </form>

      <form action={deleteAction} className="max-w-md space-y-3 border border-clay/25 bg-clay/5 p-5">
        <h2 className="font-display text-xl">Account deletion</h2>
        <p className="text-sm text-graphite">Request removal of your account. Order and payment records may be retained where required. This logs a request — nothing is deleted automatically.</p>
        <Button type="submit" variant="danger" size="sm" disabled={deletePending}>{deletePending ? "Sending…" : "Request account deletion"}</Button>
        {deleteState ? <p role="status" className="text-xs text-graphite">{deleteState.message}</p> : null}
      </form>
    </div>
  );
}
