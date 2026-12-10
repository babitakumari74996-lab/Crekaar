import type { CatalogueParams } from "./queries";

export type SearchParamMap = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

function num(value: string | string[] | undefined) {
  const raw = single(value);
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function parseCatalogueParams(sp: SearchParamMap, includeDemo: boolean, fixedCategory?: string): CatalogueParams {
  const sortRaw = single(sp.sort);
  const sort = ["featured", "newest", "price-asc", "price-desc", "name-asc"].includes(sortRaw ?? "") ? sortRaw : "featured";
  const availabilityRaw = single(sp.availability);
  const availability = ["in_stock", "made_to_order", "pricing_on_request"].includes(availabilityRaw ?? "") ? availabilityRaw : undefined;
  const pageSize = Number(single(sp.perPage));
  return {
    q: single(sp.q)?.slice(0, 80) || undefined,
    category: fixedCategory ?? single(sp.category) ?? undefined,
    room: single(sp.room) || undefined,
    type: single(sp.type) || undefined,
    material: single(sp.material) || undefined,
    colour: single(sp.colour) || undefined,
    availability,
    minPrice: num(sp.minPrice),
    maxPrice: num(sp.maxPrice),
    collection: single(sp.collection) || undefined,
    customisable: single(sp.customisable) === "1",
    sort,
    page: Math.max(1, num(sp.page) ?? 1),
    pageSize: [12, 24, 48].includes(pageSize) ? pageSize : 12,
    includeDemo,
  };
}

export function catalogueHref(basePath: string, sp: SearchParamMap, overrides: Record<string, string | number | undefined | null>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    const v = single(value);
    if (v) params.set(key, v);
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === null || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function activeFilterChips(sp: SearchParamMap, labels: Record<string, string>) {
  const skip = new Set(["page", "perPage", "sort"]);
  const chips: { key: string; value: string; label: string }[] = [];
  for (const [key, raw] of Object.entries(sp)) {
    const value = single(raw);
    if (!value || skip.has(key)) continue;
    const label = labels[key] ?? key;
    chips.push({ key, value, label: key === "customisable" ? "Customisable only" : `${label}: ${value}` });
  }
  return chips;
}
