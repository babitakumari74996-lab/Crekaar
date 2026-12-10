"use client";

import { useActionState, useState } from "react";
import { deleteAddressAction, saveAddressAction, setDefaultAddressAction } from "@/app/actions/account";
import { Badge, Button, Field, Input, Select } from "@/components/ui";
import { INDIAN_STATES } from "@/lib/utils";

type Address = {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  type: string;
  isDefault: boolean;
};

export function AddressManager({ addresses }: { addresses: Address[] }) {
  const [state, action, pending] = useActionState(saveAddressAction, null);
  const [editing, setEditing] = useState<Address | null>(null);
  const [showForm, setShowForm] = useState(addresses.length === 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl">Saved addresses</h2>
        <Button size="sm" variant="secondary" onClick={() => { setEditing(null); setShowForm(true); }}>Add address</Button>
      </div>

      {addresses.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="border border-ink/10 bg-paper p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium">{address.fullName}</p>
                {address.isDefault ? <Badge tone="olive">Default</Badge> : null}
              </div>
              <p className="mt-1 text-xs text-graphite">{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
              <p className="text-xs text-graphite">{address.city}, {address.state} {address.pincode}</p>
              <p className="mt-1 text-xs text-graphite/70">{address.phone} · {address.type}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <button type="button" onClick={() => { setEditing(address); setShowForm(true); }} className="underline">Edit</button>
                {!address.isDefault ? (
                  <form action={setDefaultAddressAction}>
                    <input type="hidden" name="id" value={address.id} />
                    <button type="submit" className="underline">Set default</button>
                  </form>
                ) : null}
                <form action={deleteAddressAction}>
                  <input type="hidden" name="id" value={address.id} />
                  <button type="submit" className="text-clay underline">Delete</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-dashed border-ink/20 bg-paper p-6 text-sm text-graphite">No addresses saved yet.</p>
      )}

      {showForm ? (
        <form action={action} className="space-y-4 border border-ink/10 bg-ivory p-5" noValidate>
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <h3 className="font-display text-lg">{editing ? "Edit address" : "New address"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="addr-name" required error={state?.errors?.fullName}>
              <Input id="addr-name" name="fullName" defaultValue={editing?.fullName} required />
            </Field>
            <Field label="Phone" htmlFor="addr-phone" required error={state?.errors?.phone}>
              <Input id="addr-phone" name="phone" defaultValue={editing?.phone} inputMode="numeric" required />
            </Field>
            <Field label="Address line 1" htmlFor="addr-line1" required className="sm:col-span-2" error={state?.errors?.line1}>
              <Input id="addr-line1" name="line1" defaultValue={editing?.line1} required />
            </Field>
            <Field label="Address line 2" htmlFor="addr-line2">
              <Input id="addr-line2" name="line2" defaultValue={editing?.line2 ?? ""} />
            </Field>
            <Field label="Landmark" htmlFor="addr-landmark">
              <Input id="addr-landmark" name="landmark" defaultValue={editing?.landmark ?? ""} />
            </Field>
            <Field label="City" htmlFor="addr-city" required error={state?.errors?.city}>
              <Input id="addr-city" name="city" defaultValue={editing?.city} required />
            </Field>
            <Field label="Pincode" htmlFor="addr-pincode" required error={state?.errors?.pincode}>
              <Input id="addr-pincode" name="pincode" defaultValue={editing?.pincode} inputMode="numeric" maxLength={6} required />
            </Field>
            <Field label="State" htmlFor="addr-state" required error={state?.errors?.state}>
              <Select id="addr-state" name="state" defaultValue={editing?.state ?? "Maharashtra"}>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Type" htmlFor="addr-type">
              <Select id="addr-type" name="type" defaultValue={editing?.type ?? "home"}>
                <option value="home">Home</option>
                <option value="office">Office</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <label className="flex min-h-11 items-center gap-2 text-sm text-graphite sm:col-span-2">
              <input type="checkbox" name="isDefault" defaultChecked={editing?.isDefault} className="h-4 w-4 accent-[var(--color-brass-deep)]" />
              Set as default address
            </label>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save address"}</Button>
            <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditing(null); }} className="border border-ink/15">Cancel</Button>
          </div>
          {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
