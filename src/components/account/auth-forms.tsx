"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, registerAction, requestPasswordResetAction } from "@/app/actions/account";
import { Button, Field, Input } from "@/components/ui";

export function LoginForm({ returnTo, defaultEmail }: { returnTo?: string; defaultEmail?: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  const [resetState, resetActionState, resetPending] = useActionState(requestPasswordResetAction, null);
  const [showReset, setShowReset] = useState(false);

  return (
    <div>
      <form action={action} className="space-y-4" noValidate>
        <input type="hidden" name="returnTo" value={returnTo ?? ""} />
        <Field label="Email" htmlFor="login-email" required error={state?.errors?.email}>
          <Input id="login-email" name="email" type="email" autoComplete="email" defaultValue={defaultEmail} required />
        </Field>
        <Field label="Password" htmlFor="login-password" required error={state?.errors?.password}>
          <Input id="login-password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <Button type="submit" className="w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
        {state && !state.ok ? <p role="alert" className="text-sm text-clay">{state.message}</p> : null}
      </form>
      <div className="mt-4 flex items-center justify-between text-xs">
        <button type="button" onClick={() => setShowReset((v) => !v)} className="underline">Forgot password?</button>
        <Link href="/account/register" className="underline">Create an account</Link>
      </div>
      {showReset ? (
        <form action={resetActionState} className="mt-4 space-y-3 border border-ink/10 bg-paper p-4" noValidate>
          <p className="text-sm font-medium">Reset your password</p>
          <Field label="Account email" htmlFor="reset-email" required>
            <Input id="reset-email" name="email" type="email" required />
          </Field>
          <Button type="submit" size="sm" variant="secondary" disabled={resetPending}>{resetPending ? "Sending…" : "Request reset"}</Button>
          {resetState ? <p role="status" className="text-xs text-graphite">{resetState.message}</p> : null}
        </form>
      ) : null}
    </div>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Full name" htmlFor="reg-name" required error={state?.errors?.name}>
        <Input id="reg-name" name="name" autoComplete="name" required />
      </Field>
      <Field label="Email" htmlFor="reg-email" required error={state?.errors?.email}>
        <Input id="reg-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Phone" htmlFor="reg-phone" required hint="Indian mobile, 10 digits" error={state?.errors?.phone}>
        <Input id="reg-phone" name="phone" inputMode="numeric" autoComplete="tel" required />
      </Field>
      <Field label="Password" htmlFor="reg-password" required hint="At least 8 characters with upper, lower and a number" error={state?.errors?.password}>
        <Input id="reg-password" name="password" type="password" autoComplete="new-password" required />
      </Field>
      <label className="flex items-start gap-3 text-sm text-graphite">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[var(--color-brass-deep)]" />
        <span>
          I accept the <Link href="/terms-and-conditions" className="underline">terms</Link> and{" "}
          <Link href="/privacy-policy" className="underline">privacy policy</Link>.
        </span>
      </label>
      {state?.errors?.consent ? <p role="alert" className="text-xs text-clay">{state.errors.consent}</p> : null}
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Creating account…" : "Create account"}</Button>
      {state && !state.ok && !state.errors ? <p role="alert" className="text-sm text-clay">{state.message}</p> : null}
      <p className="text-center text-xs">
        Already have an account? <Link href="/account/login" className="underline">Sign in</Link>
      </p>
    </form>
  );
}
