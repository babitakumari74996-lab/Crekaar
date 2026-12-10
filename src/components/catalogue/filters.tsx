"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui";
import { AVAILABILITY_OPTIONS } from "@/lib/content";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn } from "@/lib/utils";

export type Facets = { materials: string[]; colours: string[]; rooms: string[]; types: string[] };

type Props = {
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
  facets: Facets;
  categories: { name: string; slug: string }[];
  total: number;
  hideCategory?: boolean;
};

function current(sp: Record<string, string | string[] | undefined>, key: string) {
  const v = sp[key];
  return Array.isArray(v) ? v[0] ?? "" : v ?? "";
}

export function FilterPanel({ basePath, searchParams, facets, categories, total, hideCategory }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({
    category: current(searchParams, "category"),
    room: current(searchParams, "room"),
    type: current(searchParams, "type"),
    material: current(searchParams, "material"),
    colour: current(searchParams, "colour"),
    availability: current(searchParams, "availability"),
    minPrice: current(searchParams, "minPrice"),
    maxPrice: current(searchParams, "maxPrice"),
    customisable: current(searchParams, "customisable") === "1",
  });
  const close = useCallback(() => setOpen(false), []);
  const drawerRef = useFocusTrap<HTMLDivElement>(open, close);

  const activeCount = useMemo(
    () =>
      Object.entries(values).filter(([key, value]) => (key === "customisable" ? value === true : Boolean(value))).length,
    [values],
  );

  function apply() {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      const v = Array.isArray(value) ? value[0] : value;
      if (v && key !== "page") params.set(key, v);
    }
    for (const [key, value] of Object.entries(values)) {
      params.delete(key);
      if (key === "customisable") {
        if (value) params.set("customisable", "1");
      } else if (value) {
        params.set(key, String(value));
      }
    }
    router.push(`${basePath}${params.toString() ? `?${params}` : ""}`);
    setOpen(false);
  }

  function clear() {
    setValues({ category: "", room: "", type: "", material: "", colour: "", availability: "", minPrice: "", maxPrice: "", customisable: false });
    const params = new URLSearchParams();
    const q = current(searchParams, "q");
    const sort = current(searchParams, "sort");
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    router.push(`${basePath}${params.toString() ? `?${params}` : ""}`);
    setOpen(false);
  }

  const body = (
    <div className="space-y-7">
      {!hideCategory ? (
        <FilterGroup label="Category">
          <select
            aria-label="Category"
            value={values.category}
            onChange={(e) => setValues({ ...values, category: e.target.value })}
            className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </FilterGroup>
      ) : null}

      <FilterGroup label="Room type">
        <select aria-label="Room type" value={values.room} onChange={(e) => setValues({ ...values, room: e.target.value })} className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm">
          <option value="">Any room</option>
          {facets.rooms.map((r) => (
            <option key={r} value={r}>{r.replace(/-/g, " ")}</option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup label="Product type">
        <select aria-label="Product type" value={values.type} onChange={(e) => setValues({ ...values, type: e.target.value })} className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm">
          <option value="">Any type</option>
          {facets.types.map((r) => (
            <option key={r} value={r}>{r.replace(/-/g, " ")}</option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup label="Price (₹)">
        <div className="flex items-center gap-2">
          <input
            aria-label="Minimum price"
            inputMode="numeric"
            placeholder="Min"
            value={values.minPrice}
            onChange={(e) => setValues({ ...values, minPrice: e.target.value.replace(/\D/g, "") })}
            className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm"
          />
          <span aria-hidden className="text-ink/40">—</span>
          <input
            aria-label="Maximum price"
            inputMode="numeric"
            placeholder="Max"
            value={values.maxPrice}
            onChange={(e) => setValues({ ...values, maxPrice: e.target.value.replace(/\D/g, "") })}
            className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm"
          />
        </div>
        <input
          type="range"
          aria-label="Maximum price slider"
          min={0}
          max={250000}
          step={2500}
          value={Number(values.maxPrice) || 250000}
          onChange={(e) => setValues({ ...values, maxPrice: e.target.value === "250000" ? "" : e.target.value })}
          className="mt-3 w-full accent-[var(--color-brass-deep)]"
        />
        <p className="mt-1 text-xs text-graphite/70">Products priced on request are hidden when a price range is set.</p>
      </FilterGroup>

      <FilterGroup label="Availability">
        <div className="space-y-1">
          {AVAILABILITY_OPTIONS.map((option) => (
            <label key={option.value} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-graphite">
              <input
                type="radio"
                name="availability"
                value={option.value}
                checked={values.availability === option.value}
                onChange={() => setValues({ ...values, availability: values.availability === option.value ? "" : option.value })}
                className="accent-[var(--color-brass-deep)]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Material">
        <select aria-label="Material" value={values.material} onChange={(e) => setValues({ ...values, material: e.target.value })} className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm">
          <option value="">Any material</option>
          {facets.materials.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup label="Colour / finish">
        <select aria-label="Colour or finish" value={values.colour} onChange={(e) => setValues({ ...values, colour: e.target.value })} className="min-h-11 w-full border border-ink/20 bg-paper px-3 text-sm">
          <option value="">Any colour</option>
          {facets.colours.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </FilterGroup>

      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-graphite">
        <input
          type="checkbox"
          checked={values.customisable}
          onChange={(e) => setValues({ ...values, customisable: e.target.checked })}
          className="accent-[var(--color-brass-deep)]"
        />
        Customisable / made to measure only
      </label>

      <div className="flex gap-2">
        <Button onClick={apply} className="flex-1">Apply filters</Button>
        <Button variant="secondary" onClick={clear}>Clear all</Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="mb-5 flex items-center justify-between lg:hidden">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          Filters {activeCount ? `(${activeCount})` : ""}
        </Button>
        <p className="text-xs uppercase tracking-[0.12em] text-graphite/70">{total} items</p>
      </div>

      <aside aria-label="Product filters" className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-28">
          <div className="flex items-center justify-between border-b border-ink/15 pb-3">
            <p className="eyebrow">Filters</p>
            <button type="button" onClick={clear} className="text-[0.65rem] uppercase tracking-[0.1em] text-graphite underline">Clear all</button>
          </div>
          <div className="mt-5 max-h-[calc(100vh-12rem)] overflow-y-auto pr-2">{body}</div>
        </div>
      </aside>

      {open ? (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Product filters">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={close} aria-hidden />
          <div ref={drawerRef} className="absolute inset-x-0 bottom-0 flex max-h-[90vh] flex-col bg-ivory">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
              <p className="font-display text-lg">Filters</p>
              <button type="button" onClick={close} aria-label="Close filters" className="flex h-11 w-11 items-center justify-center border border-ink/15">×</button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">{body}</div>
            <div className="sticky bottom-0 border-t border-ink/10 bg-ivory p-4">
              <Button onClick={apply} className="w-full">Show {total} results</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-graphite">{label}</p>
      {children}
    </div>
  );
}

export function ActiveChips({ basePath, searchParams, labels }: { basePath: string; searchParams: Record<string, string | string[] | undefined>; labels: Record<string, string> }) {
  const router = useRouter();
  const skip = new Set(["page", "perPage", "sort"]);
  const chips = Object.entries(searchParams)
    .map(([key, raw]) => ({ key, value: Array.isArray(raw) ? raw[0] : raw }))
    .filter((chip): chip is { key: string; value: string } => Boolean(chip.value) && !skip.has(chip.key));
  if (!chips.length) return null;

  function remove(key: string) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      const value = Array.isArray(v) ? v[0] : v;
      if (value && k !== key && k !== "page") params.set(k, value);
    }
    router.push(`${basePath}${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => remove(chip.key)}
          className="flex min-h-9 items-center gap-2 border border-ink/20 bg-paper px-3 text-xs text-graphite hover:border-ink"
        >
          <span>{chip.key === "customisable" ? "Customisable only" : `${labels[chip.key] ?? chip.key}: ${chip.value}`}</span>
          <span aria-hidden className="text-sm leading-none">×</span>
          <span className="sr-only">Remove filter</span>
        </button>
      ))}
    </div>
  );
}

export function SortDropdown({ basePath, searchParams }: { basePath: string; searchParams: Record<string, string | string[] | undefined> }) {
  const router = useRouter();
  const value = current(searchParams, "sort") || "featured";
  return (
    <label className={cn("flex items-center gap-2 text-xs text-graphite")}>
      <span className="hidden uppercase tracking-[0.12em] sm:inline">Sort</span>
      <select
        aria-label="Sort products"
        value={value}
        onChange={(e) => {
          const params = new URLSearchParams();
          for (const [k, v] of Object.entries(searchParams)) {
            const val = Array.isArray(v) ? v[0] : v;
            if (val && k !== "page") params.set(k, val);
          }
          if (e.target.value !== "featured") params.set("sort", e.target.value);
          else params.delete("sort");
          router.push(`${basePath}${params.toString() ? `?${params}` : ""}`);
        }}
        className="min-h-11 border border-ink/20 bg-paper px-3 text-sm"
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="name-asc">Name: A–Z</option>
      </select>
    </label>
  );
}

export function PageSizeSelect({ basePath, searchParams }: { basePath: string; searchParams: Record<string, string | string[] | undefined> }) {
  const router = useRouter();
  const value = current(searchParams, "perPage") || "12";
  return (
    <label className="flex items-center gap-2 text-xs text-graphite">
      <span className="hidden uppercase tracking-[0.12em] sm:inline">Show</span>
      <select
        aria-label="Products per page"
        value={value}
        onChange={(e) => {
          const params = new URLSearchParams();
          for (const [k, v] of Object.entries(searchParams)) {
            const val = Array.isArray(v) ? v[0] : v;
            if (val && k !== "page" && k !== "perPage") params.set(k, val);
          }
          if (e.target.value !== "12") params.set("perPage", e.target.value);
          router.push(`${basePath}${params.toString() ? `?${params}` : ""}`);
        }}
        className="min-h-11 border border-ink/20 bg-paper px-3 text-sm"
      >
        <option value="12">12</option>
        <option value="24">24</option>
        <option value="48">48</option>
      </select>
    </label>
  );
}
