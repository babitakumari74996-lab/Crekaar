"use client";
/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";
import {
  adminLoginAction,
  deleteMediaAction,
  purgeDemoDataAction,
  saveSettingsAction,
  updateEnquiryAction,
  uploadMediaAction,
} from "@/app/actions/admin";
import { Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";

export function AdminLoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState(adminLoginAction, null);
  return (
    <div>
      <form action={action} className="space-y-4" noValidate>
        <Field label="Admin email" htmlFor="admin-email" required>
          <Input id="admin-email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Password" htmlFor="admin-password" required>
          <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <Button type="submit" className="w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in to admin"}</Button>
        {state && !state.ok ? <p role="alert" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p> : null}
      </form>
      {demo ? (
        <div className="mt-4 border border-brass/30 bg-brass/5 p-3 text-xs text-graphite">
          <p className="font-semibold uppercase tracking-[0.12em] text-brass-deep">Demo admin</p>
          <p className="mt-1">admin@crekaar.in / Crekaar@2026 — seeded demo credentials. Change them before launch.</p>
        </div>
      ) : null}
    </div>
  );
}

export function DeleteButton({ resource, id, label = "Delete" }: { resource: string; id: number; label?: string }) {
  return (
    <form
      action={async (formData: FormData) => {
        const { deleteResourceAction } = await import("@/app/actions/admin");
        await deleteResourceAction(formData);
      }}
      onSubmit={(e) => {
        if (!window.confirm("Delete this record? This cannot be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="resource" value={resource} />
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-[0.65rem] uppercase tracking-[0.1em] text-clay underline">{label}</button>
    </form>
  );
}

export function StatusUpdateForm({
  id,
  type,
  current,
  options,
  notes,
}: {
  id: number;
  type: "enquiry" | "consultation";
  current: string;
  options: readonly string[];
  notes?: string | null;
}) {
  const [state, action, pending] = useActionState(updateEnquiryAction, null);
  return (
    <form action={action} className="mt-3 space-y-2 border-t border-ink/10 pt-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="type" value={type} />
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-[0.62rem] uppercase tracking-[0.1em] text-graphite">
          Status
          <Select name="status" defaultValue={current} className="mt-1 min-h-10 py-1 text-xs">
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
          </Select>
        </label>
        <label className="flex-1 text-[0.62rem] uppercase tracking-[0.1em] text-graphite">
          Internal notes
          <Textarea name="notes" defaultValue={notes ?? ""} rows={1} className="mt-1 min-h-10 py-1 text-xs" />
        </label>
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>{pending ? "Saving…" : "Update"}</Button>
      </div>
      {state ? <p className={state.ok ? "text-xs text-olive" : "text-xs text-clay"} role="status">{state.message}</p> : null}
    </form>
  );
}

const BOOLEAN_KEYS = new Set(["demo_mode", "guest_checkout_enabled", "cod_enabled", "coupons_enabled", "maintenance_mode"]);

export function SettingsForm({ rows, submitLabel = "Save settings" }: { rows: { key: string; value: string; label: string | null }[]; submitLabel?: string }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <Field key={row.key} label={row.label ?? row.key} htmlFor={`setting-${row.key}`} hint={row.key}>
            {BOOLEAN_KEYS.has(row.key) ? (
              <Select id={`setting-${row.key}`} name={row.key} defaultValue={row.value === "true" ? "true" : "false"}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </Select>
            ) : row.key === "announcement" || row.key === "brand_tagline" || row.key === "amravati_address" ? (
              <Textarea id={`setting-${row.key}`} name={row.key} defaultValue={row.value} rows={2} />
            ) : (
              <Input id={`setting-${row.key}`} name={row.key} defaultValue={row.value} />
            )}
          </Field>
        ))}
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
      {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
    </form>
  );
}

export function MediaManager({ assets }: { assets: { id: number; url: string; filename: string; mimeType: string; size: number; alt: string | null }[] }) {
  const [state, action, pending] = useActionState(uploadMediaAction, null);
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form action={action} className="space-y-3 border border-ink/10 bg-paper p-4">
          <p className="font-display text-lg">Upload media</p>
          <Field label="File" htmlFor="media-file" required hint="JPG, PNG, WebP (5 MB) or GLB/GLTF (15 MB)">
            <input id="media-file" name="file" type="file" required accept="image/jpeg,image/png,image/webp,.glb,.gltf" className="block w-full border border-ink/20 bg-ivory p-2 text-xs" />
          </Field>
          <Field label="Alt text" htmlFor="media-alt" hint="Required for accessibility on public pages">
            <Input id="media-alt" name="alt" />
          </Field>
          <Button type="submit" disabled={pending}>{pending ? "Uploading…" : "Upload"}</Button>
          {state ? (
            <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-xs text-olive" : "text-xs text-clay"}>
              {state.message}
            </p>
          ) : null}
        </form>
        <p className="mt-3 text-xs text-graphite/70">
          Uploads are served from <code>/api/media/&lt;id&gt;</code>. Product photography can also be referenced by remote URL in
          the product editor.
        </p>
      </div>
      <div className="lg:col-span-7">
        {assets.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {assets.map((asset) => (
              <li key={asset.id} className="border border-ink/10 bg-paper p-3">
                {asset.mimeType.startsWith("image/") ? (
                  <img src={asset.url} alt={asset.alt ?? asset.filename} width={300} height={200} className="h-32 w-full object-cover" />
                ) : (
                  <div className="flex h-32 items-center justify-center bg-stone-soft text-xs uppercase tracking-[0.12em]">3D / binary asset</div>
                )}
                <p className="mt-2 truncate text-xs font-medium">{asset.filename}</p>
                <p className="text-[0.6rem] text-graphite/60">{Math.round(asset.size / 1024)} KB · {asset.mimeType}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => { await navigator.clipboard.writeText(asset.url); setCopied(asset.url); }}
                    className="text-[0.65rem] uppercase tracking-[0.1em] underline"
                  >
                    {copied === asset.url ? "Copied" : "Copy URL"}
                  </button>
                  <form action={deleteMediaAction} onSubmit={(e) => { if (!window.confirm("Delete this asset?")) e.preventDefault(); }}>
                    <input type="hidden" name="id" value={asset.id} />
                    <button type="submit" className="text-[0.65rem] uppercase tracking-[0.1em] text-clay underline">Delete</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-ink/20 p-6 text-sm text-graphite">No media uploaded yet.</p>
        )}
      </div>
    </div>
  );
}

export function PurgeDemoButton({ isAdmin }: { isAdmin: boolean }) {
  const [state, action, pending] = useActionState(purgeDemoDataAction, null);
  return (
    <form action={action} className="space-y-2 border border-clay/30 bg-clay/5 p-4" onSubmit={(e) => { if (!window.confirm("Purge ALL demo products, portfolio entries, testimonials, room scenes, collections and coupons?")) e.preventDefault(); }}>
      <p className="text-sm font-medium">Purge demo data</p>
      <p className="text-xs text-graphite">Removes every record with is_demo = true. Irreversible. Run before production launch.</p>
      <Button type="submit" variant="danger" size="sm" disabled={pending || !isAdmin}>{pending ? "Purging…" : "Purge demo data"}</Button>
      {!isAdmin ? <p className="text-xs text-graphite">Only the admin role can purge demo data.</p> : null}
      {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-xs text-olive" : "text-xs text-clay"}>{state.message}</p> : null}
    </form>
  );
}

export function DemoMarker({ isDemo }: { isDemo: boolean }) {
  return isDemo ? <Badge tone="clay">DEMO</Badge> : <span className="text-[0.6rem] uppercase tracking-[0.1em] text-graphite/50">Live</span>;
}
