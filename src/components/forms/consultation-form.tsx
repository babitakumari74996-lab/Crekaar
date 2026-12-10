"use client";

import { useActionState } from "react";
import { submitConsultation } from "@/app/actions/shop";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { CONSULTATION_SLOTS, SERVICE_TYPES } from "@/lib/content";
import { budgetRanges } from "@/lib/validation";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export function ConsultationForm({ defaultService, whatsappNumber }: { defaultService?: string; whatsappNumber: string }) {
  const [state, action, pending] = useActionState(submitConsultation, null);
  const today = new Date().toISOString().slice(0, 10);
  const service = SERVICE_TYPES.some((s) => s.value === defaultService) ? defaultService : "interior-design";

  if (state?.ok && state.reference) {
    return (
      <div className="border border-olive/30 bg-olive/5 p-6">
        <p className="eyebrow text-olive">Request received</p>
        <h2 className="mt-3 font-display text-2xl">Reference {state.reference}</h2>
        <p className="mt-2 text-sm leading-relaxed text-graphite">{state.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={whatsappHref(WHATSAPP_MESSAGES.consultation(state.reference, service ?? "interior-design"), whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center border border-olive/40 bg-olive/10 px-4 text-xs uppercase tracking-[0.12em] text-olive"
          >
            Follow up on WhatsApp
          </a>
          <a href="/portfolio" className="inline-flex min-h-11 items-center border border-ink/15 px-4 text-xs uppercase tracking-[0.12em]">See the portfolio</a>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Service" htmlFor="serviceType" required error={state?.errors?.serviceType}>
        <Select id="serviceType" name="serviceType" defaultValue={service}>
          {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
      </Field>
      <Field label="Project type" htmlFor="projectType" required>
        <Select id="projectType" name="projectType" defaultValue="residential">
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </Select>
      </Field>
      <Field label="City / location" htmlFor="city" required error={state?.errors?.city}>
        <Input id="city" name="city" defaultValue="Pune" required />
      </Field>
      <Field label="Preferred date" htmlFor="preferredDate" required hint="Not a confirmed booking — availability is verified by the team." error={state?.errors?.preferredDate}>
        <Input id="preferredDate" name="preferredDate" type="date" min={today} required />
      </Field>
      <Field label="Preferred time slot" htmlFor="preferredTimeSlot" required>
        <Select id="preferredTimeSlot" name="preferredTimeSlot" defaultValue={CONSULTATION_SLOTS[0]}>
          {CONSULTATION_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </Select>
      </Field>
      <Field label="Budget range" htmlFor="budgetRange" hint="Optional">
        <Select id="budgetRange" name="budgetRange" defaultValue="Not sure / need guidance">
          {budgetRanges.map((b) => <option key={b} value={b}>{b}</option>)}
        </Select>
      </Field>
      <Field label="Name" htmlFor="consult-name" required error={state?.errors?.name}>
        <Input id="consult-name" name="name" autoComplete="name" required />
      </Field>
      <Field label="Phone" htmlFor="consult-phone" required error={state?.errors?.phone}>
        <Input id="consult-phone" name="phone" inputMode="numeric" autoComplete="tel" required />
      </Field>
      <Field label="Email" htmlFor="consult-email" required className="sm:col-span-2" error={state?.errors?.email}>
        <Input id="consult-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Project requirements" htmlFor="requirements" className="sm:col-span-2">
        <Textarea id="requirements" name="requirements" rows={4} placeholder="Rooms involved, scope, what matters most to you…" />
      </Field>
      <label className="flex items-start gap-3 text-sm text-graphite sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[var(--color-brass-deep)]" />
        <span>I agree to be contacted to confirm availability. I understand this request is not a confirmed booking.</span>
      </label>
      {state?.errors?.consent ? <p role="alert" className="text-xs text-clay sm:col-span-2">{state.errors.consent}</p> : null}
      <Button type="submit" size="lg" className="sm:col-span-2" disabled={pending}>{pending ? "Sending request…" : "Request consultation"}</Button>
      {state && !state.ok ? <p role="alert" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay sm:col-span-2">{state.message}</p> : null}
      <p className="text-xs text-graphite/70 sm:col-span-2">
        Calendar integration is AWAITING CONFIGURATION. Requests are reviewed by the team during working hours: Monday closed,
        Tuesday–Sunday 10:00 AM – 8:00 PM.
      </p>
    </form>
  );
}
