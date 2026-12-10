"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { submitCustomEnquiry } from "@/app/actions/shop";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { FURNITURE_TYPES, ROOM_TYPES } from "@/lib/content";
import { budgetRanges } from "@/lib/validation";
import { whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

type Values = {
  furnitureType: string;
  roomType: string;
  width: string;
  height: string;
  depth: string;
  unit: string;
  materialPreference: string;
  finishPreference: string;
  colourPreference: string;
  city: string;
  budgetRange: string;
  name: string;
  phone: string;
  email: string;
  description: string;
  preferredContactMethod: string;
  consent: boolean;
};

const DRAFT_KEY = "crekaar-custom-draft";

const STEPS = ["The piece", "Materials", "Contact"];

export function CustomStudio({ whatsappNumber, defaultType, productContext }: { whatsappNumber: string; defaultType?: string; productContext?: string }) {
  const [state, action, pending] = useActionState(submitCustomEnquiry, null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<string[]>([]);
  const [idempotencyKey] = useState(() => `ce-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`);
  const [values, setValues] = useState<Values>({
    furnitureType: FURNITURE_TYPES.some((f) => f.value === defaultType) ? (defaultType as string) : "sofa",
    roomType: "living-room",
    width: "",
    height: "",
    depth: "",
    unit: "mm",
    materialPreference: "",
    finishPreference: "",
    colourPreference: "",
    city: "Pune",
    budgetRange: "Not sure / need guidance",
    name: "",
    phone: "",
    email: "",
    description: productContext ? `I would like to discuss this piece: ${productContext}. ` : "",
    preferredContactMethod: "whatsapp",
    consent: false,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Values>;
        setValues((prev) => ({ ...prev, ...parsed, consent: false }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const { consent, ...draft } = values;
    void consent;
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [values]);

  const dimsPreview = useMemo(() => {
    const parts = [values.width && `W ${values.width}`, values.depth && `D ${values.depth}`, values.height && `H ${values.height}`].filter(Boolean);
    return parts.length ? `${parts.join(" × ")} ${values.unit}` : "Dimensions to be confirmed";
  }, [values.width, values.depth, values.height, values.unit]);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validate(current: number) {
    const next: Record<string, string> = {};
    if (current === 0) {
      if (!values.description.trim() || values.description.trim().length < 20) next.description = "Please describe what you want to create (20 characters minimum)";
      if (!values.furnitureType) next.furnitureType = "Choose a furniture type";
      if (!values.roomType) next.roomType = "Choose a room";
    }
    if (current === 2) {
      if (values.name.trim().length < 2) next.name = "Enter your name";
      if (!/^[6-9]\d{9}$/.test(values.phone.replace(/\D/g, "").replace(/^91/, ""))) next.phone = "Enter a valid 10-digit Indian mobile number starting 6–9";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = "Enter a valid email";
      if (!values.consent) next.consent = "Please agree to be contacted about this enquiry";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  if (state?.ok && state.reference) {
    return (
      <div className="border border-olive/30 bg-olive/5 p-6 md:p-8">
        <p className="eyebrow text-olive">Received</p>
        <h2 className="mt-3 font-display text-3xl">Enquiry {state.reference}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">{state.message}</p>
        <p className="mt-4 text-sm text-graphite">
          Keep your reference. No price, delivery date or material availability has been confirmed yet — our team will
          discuss those with you.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappHref(WHATSAPP_MESSAGES.custom(state.reference, values.furnitureType, values.city), whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center border border-olive/40 bg-olive/10 px-5 text-xs uppercase tracking-[0.14em] text-olive"
          >
            Follow up on WhatsApp
          </a>
          <Link href="/account" className="inline-flex min-h-12 items-center border border-ink/20 px-5 text-xs uppercase tracking-[0.14em]">View in account</Link>
          <Link href="/shop" className="inline-flex min-h-12 items-center px-2 text-xs uppercase tracking-[0.14em] underline">Back to the shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ol className="flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.12em]">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${i === step ? "border-ink bg-ink text-ivory" : i < step ? "border-olive text-olive" : "border-ink/25 text-graphite/60"}`}>{i < step ? "✓" : i + 1}</span>
            <span className={i === step ? "text-ink" : "text-graphite/60"}>{label}</span>
            {i < STEPS.length - 1 ? <span aria-hidden className="mx-1 text-ink/25">—</span> : null}
          </li>
        ))}
      </ol>

      <form action={action} className="mt-6 space-y-6" noValidate>
        <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
        <input type="hidden" name="productContext" value={productContext ?? ""} />
        {Object.entries(values).map(([key, value]) =>
          key === "consent" ? null : <input key={key} type="hidden" name={key} value={String(value)} />,
        )}
        {values.consent ? <input type="hidden" name="consent" value="on" /> : null}

        <section hidden={step !== 0} aria-labelledby="studio-step-one" className="grid gap-4 sm:grid-cols-2">
          <h2 id="studio-step-one" className="font-display text-2xl sm:col-span-2">What would you like to make?</h2>
          <Field label="Furniture type" htmlFor="furnitureType" required error={errors.furnitureType ?? state?.errors?.furnitureType}>
            <Select id="furnitureType" value={values.furnitureType} onChange={(e) => set("furnitureType", e.target.value)}>
              {FURNITURE_TYPES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </Select>
          </Field>
          <Field label="Room type" htmlFor="roomType" required error={errors.roomType ?? state?.errors?.roomType}>
            <Select id="roomType" value={values.roomType} onChange={(e) => set("roomType", e.target.value)}>
              {ROOM_TYPES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-graphite">Approximate dimensions</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Field label="Width" htmlFor="width"><Input id="width" inputMode="decimal" value={values.width} onChange={(e) => set("width", e.target.value)} /></Field>
              <Field label="Height" htmlFor="height"><Input id="height" inputMode="decimal" value={values.height} onChange={(e) => set("height", e.target.value)} /></Field>
              <Field label="Depth" htmlFor="depth"><Input id="depth" inputMode="decimal" value={values.depth} onChange={(e) => set("depth", e.target.value)} /></Field>
              <Field label="Unit" htmlFor="unit">
                <Select id="unit" value={values.unit} onChange={(e) => set("unit", e.target.value)}>
                  <option value="mm">mm</option>
                  <option value="cm">cm</option>
                  <option value="inch">inch</option>
                  <option value="ft">ft</option>
                </Select>
              </Field>
            </div>
            <p className="mt-1 text-xs text-graphite/70">{dimsPreview}. Exact measurements are taken at the site visit or call.</p>
          </div>
          <Field label="What do you want to create?" htmlFor="description" required className="sm:col-span-2" hint="Describe the piece, how you will use it, and anything you already know about the room." error={errors.description ?? state?.errors?.description}>
            <Textarea id="description" value={values.description} onChange={(e) => set("description", e.target.value)} rows={5} required />
          </Field>
        </section>

        <section hidden={step !== 1} aria-labelledby="studio-step-two" className="grid gap-4 sm:grid-cols-2">
          <h2 id="studio-step-two" className="font-display text-2xl sm:col-span-2">Materials & intent</h2>
          <Field label="Material preference" htmlFor="materialPreference">
            <Input id="materialPreference" value={values.materialPreference} onChange={(e) => set("materialPreference", e.target.value)} placeholder="Solid teak, oak veneer, laminate…" />
          </Field>
          <Field label="Finish preference" htmlFor="finishPreference">
            <Input id="finishPreference" value={values.finishPreference} onChange={(e) => set("finishPreference", e.target.value)} placeholder="Matte, oiled, satin…" />
          </Field>
          <Field label="Colour preference" htmlFor="colourPreference">
            <Input id="colourPreference" value={values.colourPreference} onChange={(e) => set("colourPreference", e.target.value)} placeholder="Warm ivory, olive, smoked oak…" />
          </Field>
          <Field label="City" htmlFor="city" required>
            <Select id="city" value={values.city} onChange={(e) => set("city", e.target.value)}>
              <option value="Pune">Pune</option>
              <option value="Amravati">Amravati</option>
              <option value="Other">Other city</option>
            </Select>
          </Field>
          <Field label="Budget range" htmlFor="budgetRange" className="sm:col-span-2" hint="Optional. If you are unsure, we will guide you.">
            <Select id="budgetRange" value={values.budgetRange} onChange={(e) => set("budgetRange", e.target.value)}>
              {budgetRanges.map((range) => <option key={range} value={range}>{range}</option>)}
            </Select>
          </Field>
          <p className="border border-ink/10 bg-paper p-3 text-xs text-graphite sm:col-span-2">
            Budget ranges help us shortlist materials. They are not a quotation, and no price is generated on this platform for
            custom work.
          </p>
        </section>

        <section hidden={step !== 2} aria-labelledby="studio-step-three" className="grid gap-4 sm:grid-cols-2">
          <h2 id="studio-step-three" className="font-display text-2xl sm:col-span-2">How should we reach you?</h2>
          <Field label="Name" htmlFor="name" required error={errors.name ?? state?.errors?.name}>
            <Input id="name" value={values.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
          </Field>
          <Field label="Phone" htmlFor="phone" required hint="Indian mobile, 10 digits" error={errors.phone ?? state?.errors?.phone}>
            <Input id="phone" value={values.phone} onChange={(e) => set("phone", e.target.value)} inputMode="numeric" autoComplete="tel" required />
          </Field>
          <Field label="Email" htmlFor="email" required error={errors.email ?? state?.errors?.email}>
            <Input id="email" type="email" value={values.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" required />
          </Field>
          <Field label="Preferred contact" htmlFor="preferredContactMethod">
            <Select id="preferredContactMethod" value={values.preferredContactMethod} onChange={(e) => set("preferredContactMethod", e.target.value)}>
              <option value="whatsapp">WhatsApp</option>
              <option value="phone">Phone call</option>
              <option value="email">Email</option>
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Reference images" htmlFor="images" hint="JPG, PNG or WebP. Maximum 5 MB each, up to 6 files.">
              <input
                id="images"
                name="images"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const selected = Array.from(e.target.files ?? []);
                  const invalid = selected.find((f) => f.size > 5 * 1024 * 1024);
                  if (invalid) {
                    setErrors((prev) => ({ ...prev, images: `${invalid.name} is larger than 5 MB. Please compress it first.` }));
                    e.target.value = "";
                    setFiles([]);
                    return;
                  }
                  setFiles(selected.map((f) => `${f.name} (${Math.round(f.size / 1024)} KB)`));
                  setErrors((prev) => ({ ...prev, images: "" }));
                }}
                className="block w-full border border-ink/20 bg-paper p-3 text-sm"
              />
            </Field>
            {files.length ? <ul className="mt-2 space-y-1 text-xs text-graphite">{files.map((f) => <li key={f}>{f}</li>)}</ul> : null}
            {errors.images ? <p role="alert" className="mt-1 text-xs text-clay">{errors.images}</p> : null}
            <p className="mt-2 text-xs text-graphite/70">Images are stored privately. Only Crekaar staff can view them.</p>
          </div>
          <label className="flex items-start gap-3 text-sm text-graphite sm:col-span-2">
            <input type="checkbox" checked={values.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--color-brass-deep)]" />
            <span>I agree to be contacted by Crekaar about this enquiry. I understand that pricing and availability are confirmed after a conversation.</span>
          </label>
          {errors.consent ? <p role="alert" className="text-xs text-clay sm:col-span-2">{errors.consent}</p> : null}
          {state && !state.ok ? <p role="alert" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay sm:col-span-2">{state.message}</p> : null}
        </section>

        <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
          <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="border border-ink/15">← Back</Button>
          {step < 2 ? (
            <Button type="button" onClick={() => { if (validate(step)) setStep((s) => s + 1); }}>Continue →</Button>
          ) : (
            <Button type="submit" disabled={pending || !values.consent}>{pending ? "Submitting…" : "Submit enquiry"}</Button>
          )}
        </div>
        <p className="text-xs text-graphite/70">Your draft saves on this device as you go. Submitting twice quickly is prevented.</p>
      </form>
    </div>
  );
}
