"use client";

import { useActionState } from "react";
import { submitContactMessage } from "@/app/actions/shop";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { CONTACT_ENQUIRY_TYPES } from "@/lib/content";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContactMessage, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Name" htmlFor="contact-name" required error={state?.errors?.name}>
        <Input id="contact-name" name="name" autoComplete="name" required />
      </Field>
      <Field label="Phone" htmlFor="contact-phone" required error={state?.errors?.phone}>
        <Input id="contact-phone" name="phone" inputMode="numeric" autoComplete="tel" required />
      </Field>
      <Field label="Email" htmlFor="contact-email" required error={state?.errors?.email}>
        <Input id="contact-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="City" htmlFor="contact-city">
        <Input id="contact-city" name="city" autoComplete="address-level2" />
      </Field>
      <Field label="Enquiry type" htmlFor="enquiryType" required className="sm:col-span-2">
        <Select id="enquiryType" name="enquiryType" defaultValue="custom-furniture">
          {CONTACT_ENQUIRY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
      </Field>
      <Field label="Message" htmlFor="contact-message" required className="sm:col-span-2" error={state?.errors?.message}>
        <Textarea id="contact-message" name="message" rows={5} required minLength={10} />
      </Field>
      <label className="flex items-start gap-3 text-sm text-graphite sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[var(--color-brass-deep)]" />
        <span>I agree to be contacted about this enquiry.</span>
      </label>
      <Button type="submit" className="sm:col-span-2" disabled={pending}>{pending ? "Sending…" : "Send message"}</Button>
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={`sm:col-span-2 border p-3 text-sm ${state.ok ? "border-olive/30 bg-olive/5 text-olive" : "border-clay/30 bg-clay/5 text-clay"}`}>
          {state.message}
        </p>
      ) : null}
      <p className="text-xs text-graphite/70 sm:col-span-2">Email notifications to the team are AWAITING CONFIGURATION; your message is stored in the admin inbox.</p>
    </form>
  );
}
