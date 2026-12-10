"use client";

import { useActionState, useEffect, useState } from "react";
import { saveResourceAction, saveThreeAssetAction } from "@/app/actions/admin";
import { DeleteButton, DemoMarker } from "@/components/admin/forms";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import type { AdminRecord, FieldConfig, ResourceConfig } from "@/lib/admin-config";

function renderField(field: FieldConfig, record: AdminRecord | null) {
  const id = `field-${field.name}`;
  const raw = record?.[field.name];
  if (field.type === "checkbox") {
    const checked = raw === undefined ? true : Boolean(raw);
    return (
      <label key={field.name} className="flex min-h-11 items-center gap-2 text-sm text-graphite">
        <input id={id} type="checkbox" name={field.name} defaultChecked={checked} className="h-4 w-4 accent-[var(--color-brass-deep)]" />
        {field.label}
      </label>
    );
  }
  return (
    <Field key={field.name} label={field.label} htmlFor={id} required={field.required} hint={field.hint} className={field.wide ? "sm:col-span-2" : undefined}>
      {field.type === "textarea" ? (
        <Textarea id={id} name={field.name} defaultValue={raw === undefined || raw === null ? "" : String(raw)} rows={field.name === "content" ? 10 : 3} required={field.required} />
      ) : field.type === "select" ? (
        <Select id={id} name={field.name} defaultValue={raw != null ? String(raw) : field.options?.[0]?.value} required={field.required}>
          {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      ) : (
        <Input
          id={id}
          name={field.name}
          type={field.type === "date" ? "date" : field.type === "number" ? "number" : field.type === "email" ? "email" : "text"}
          defaultValue={raw === undefined || raw === null ? "" : String(raw)}
          required={field.required}
        />
      )}
    </Field>
  );
}

export function RecordEditor({ resource, config, record, onDone }: { resource: string; config: ResourceConfig; record: AdminRecord | null; onDone: () => void }) {
  const [state, action, pending] = useActionState(saveResourceAction, null);
  useEffect(() => {
    if (!state?.ok) return;
    const timer = window.setTimeout(onDone, 900);
    return () => window.clearTimeout(timer);
  }, [state, onDone]);
  return (
    <form action={action} className="space-y-4 border border-ink/15 bg-paper p-4">
      <input type="hidden" name="resource" value={resource} />
      <input type="hidden" name="id" value={String(record?.id ?? "")} />
      <p className="font-display text-lg">{record ? `Edit ${config.title.replace(/s$/, "")}` : `New ${config.title.replace(/s$/, "")}`}</p>
      <div className="grid gap-4 sm:grid-cols-2">{config.fields.map((field) => renderField(field, record))}</div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        <Button type="button" variant="ghost" onClick={onDone} className="border border-ink/15">Close</Button>
      </div>
      {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
    </form>
  );
}

export function ResourceManager({ resource, config, rows }: { resource: string; config: ResourceConfig; rows: AdminRecord[] }) {
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-5">
      {creating ? (
        <RecordEditor resource={resource} config={config} record={null} onDone={() => setCreating(false)} />
      ) : editing ? (
        <RecordEditor resource={resource} config={config} record={editing} onDone={() => setEditing(null)} />
      ) : (
        <Button size="sm" onClick={() => setCreating(true)}>New {config.title.replace(/s$/, "")}</Button>
      )}

      <div className="overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="bg-stone-soft/60 text-[0.62rem] uppercase tracking-[0.12em] text-graphite">
            <tr>
              {config.columns.map((column) => <th key={column.name} className="px-3 py-2">{column.label}</th>)}
              {config.demoAware ? <th className="px-3 py-2">Data</th> : null}
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10 bg-paper">
            {rows.map((row) => (
              <tr key={String(row.id)}>
                {config.columns.map((column) => (
                  <td key={column.name} className="px-3 py-2 align-top">
                    {typeof row[column.name] === "boolean" ? (row[column.name] ? "Yes" : "No") : String(row[column.name] ?? "—").slice(0, 90)}
                  </td>
                ))}
                {config.demoAware ? <td className="px-3 py-2"><DemoMarker isDemo={Boolean(row.isDemo)} /></td> : null}
                <td className="px-3 py-2 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <button type="button" onClick={() => { setCreating(false); setEditing(row); }} className="text-[0.65rem] uppercase tracking-[0.1em] underline">Edit</button>
                    <DeleteButton resource={resource} id={Number(row.id)} />
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr><td colSpan={config.columns.length + (config.demoAware ? 2 : 1)} className="px-3 py-8 text-center text-graphite">No records yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-graphite/70">{config.description}</p>
    </div>
  );
}

type ThreeProduct = {
  id: number;
  name: string;
  isDemo: boolean;
  model3dUrl: string | null;
  model3dPosterUrl: string | null;
  model3dMobileUrl: string | null;
  model3dFormat: string | null;
  model3dPolyCount: number | null;
  is3dEnabled: boolean;
};

export function ThreeAssetsManager({ products }: { products: ThreeProduct[] }) {
  return (
    <div className="space-y-3">
      {products.map((product) => (
        <details key={product.id} className="border border-ink/10 bg-paper p-4">
          <summary className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium">{product.name}</span>
            <span className="flex items-center gap-2">
              <DemoMarker isDemo={product.isDemo} />
              <span className={`text-[0.62rem] uppercase tracking-[0.1em] ${product.is3dEnabled ? "text-olive" : "text-graphite/60"}`}>
                {product.is3dEnabled ? "3D enabled" : "3D off"}
              </span>
              <span aria-hidden className="acc-icon text-lg text-graphite">+</span>
            </span>
          </summary>
          <ThreeAssetForm product={product} />
        </details>
      ))}
    </div>
  );
}

function ThreeAssetForm({ product }: { product: ThreeProduct }) {
  const [state, action, pending] = useActionState(saveThreeAssetAction, null);
  return (
    <form action={action} className="mt-4 grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="productId" value={product.id} />
      <Field label="Model URL (GLB/GLTF)" htmlFor={`model-${product.id}`} hint="Use /api/media/<id> from the media library, or a procedural fallback">
        <Input id={`model-${product.id}`} name="model3dUrl" defaultValue={product.model3dUrl ?? ""} />
      </Field>
      <Field label="Format" htmlFor={`format-${product.id}`}>
        <Input id={`format-${product.id}`} name="model3dFormat" defaultValue={product.model3dFormat ?? ""} placeholder="glb / gltf / procedural" />
      </Field>
      <Field label="Poster image URL" htmlFor={`poster-${product.id}`}>
        <Input id={`poster-${product.id}`} name="model3dPosterUrl" defaultValue={product.model3dPosterUrl ?? ""} />
      </Field>
      <Field label="Mobile variant URL" htmlFor={`mobile-${product.id}`}>
        <Input id={`mobile-${product.id}`} name="model3dMobileUrl" defaultValue={product.model3dMobileUrl ?? ""} />
      </Field>
      <Field label="Poly count" htmlFor={`poly-${product.id}`}>
        <Input id={`poly-${product.id}`} name="model3dPolyCount" type="number" defaultValue={product.model3dPolyCount ?? ""} />
      </Field>
      <label className="flex min-h-11 items-center gap-2 text-sm text-graphite">
        <input type="checkbox" name="is3dEnabled" defaultChecked={product.is3dEnabled} className="h-4 w-4 accent-[var(--color-brass-deep)]" />
        Enable 3D tab on the product page
      </label>
      <div className="sm:col-span-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? "Saving…" : "Save 3D metadata"}</Button>
        {state ? <p role={state.ok ? "status" : "alert"} className={`mt-2 text-xs ${state.ok ? "text-olive" : "text-clay"}`}>{state.message}</p> : null}
      </div>
    </form>
  );
}
