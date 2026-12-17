/**
 * Inventory listings: which units a collection holds, the sidebar filters with counts,
 * sorting and paging. Pure functions over the data layer's units.
 *
 * Query parameters are the live store's (`filter.p.m.custom.*`, `filter.v.price.gte/lte`,
 * `sort_by`, `page`), so current links and indexed filter URLs keep working.
 */
import type { CollectionCondition, DealerConfig, FacetConfig, InventoryCollection, ModelFacetConfig, SortKey } from "@/lib/dealers/types";
import type { Model, Unit } from "@/lib/data/types";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "manual", label: "Featured" },
  { value: "title-ascending", label: "Alphabetically, A-Z" },
  { value: "title-descending", label: "Alphabetically, Z-A" },
  { value: "price-ascending", label: "Price, low to high" },
  { value: "price-descending", label: "Price, high to low" },
  { value: "created-ascending", label: "Date, old to new" },
  { value: "created-descending", label: "Date, new to old" },
];
export const PRICE_MIN_PARAM = "filter.v.price.gte";
export const PRICE_MAX_PARAM = "filter.v.price.lte";

const norm = (s: string) => s.trim().toLowerCase();

function conditionHolds(unit: Unit, c: CollectionCondition): boolean {
  const wanted = c.in.map(norm);
  let hit: boolean;
  switch (c.field) {
    case "tag":
      hit = (unit.tags ?? []).some((t) => wanted.includes(norm(t)));
      break;
    case "clearance":
      hit = wanted.includes(String(unit.closeout === true));
      break;
    default: {
      const v = unit[c.field];
      hit = v != null && wanted.includes(norm(String(v)));
    }
  }
  return c.not ? !hit : hit;
}

export function matchesCollection(unit: Unit, col: InventoryCollection): boolean {
  if (col.conditions.length === 0) return true;
  return col.match === "any" ? col.conditions.some((c) => conditionHolds(unit, c)) : col.conditions.every((c) => conditionHolds(unit, c));
}

export function getCollection(dealer: DealerConfig, handle: string): InventoryCollection | undefined {
  return dealer.collections.find((c) => c.handle === handle);
}

/** Where a sold unit redirects: its own setting, else the first matching trailer-type collection, else its lot. */
export function inventoryCollectionFor(dealer: DealerConfig, unit: Unit, lotCollection?: string): string {
  if (unit.inventoryCollection) return unit.inventoryCollection;
  const byType = dealer.collections.find((c) => c.soldRedirect && matchesCollection(unit, c));
  return byType?.handle ?? lotCollection ?? "shop-trailers";
}

/** The value a unit shows under a filter, as the live store labels it ("24'", "10,000"). */
export function facetValue(unit: Unit, field: FacetConfig["field"]): string | undefined {
  const v = unit[field];
  if (v == null || v === "") return undefined;
  if (field === "lengthFt") return `${v}'`;
  return String(v);
}

/** What a listing needs from an item, whatever it is (unit or model). */
export interface Listable {
  title: string;
  price: number;
  listedAt?: string;
}

/** A filter bound to the items it reads. */
export interface Facet<T> {
  id: string;
  label: string;
  param: string;
  value: (item: T) => string | undefined;
}

export const unitFacets = (dealer: DealerConfig): Facet<Unit>[] =>
  dealer.facets.map((f) => ({ id: f.id, label: f.label, param: f.param, value: (u) => facetValue(u, f.field) }));

export function modelFacetValue(m: Model, field: ModelFacetConfig["field"]): string | undefined {
  const v = typeof field === "object" ? m.glances?.find((g) => g.label === field.glance)?.value : m[field];
  return v == null || v === "" ? undefined : String(v);
}

export const modelFacets = (dealer: DealerConfig): Facet<Model>[] =>
  dealer.modelFacets.map((f) => ({ id: f.id, label: f.label, param: f.param, value: (m) => modelFacetValue(m, f.field) }));

/** A model's list price for sorting and the price filter: its lowest priced variant (0 = price on quote). */
export function modelPrice(m: Model): number {
  const p = m.variants.map((v) => v.price).filter((x) => x > 0);
  return p.length ? Math.min(...p) : 0;
}

/** Where a listing lives: its path and default sort (left out of URLs). */
export interface ListingBase {
  path: string;
  defaultSort: SortKey;
}

function numeric(s: string): number | undefined {
  const n = Number(s.replace(/[,'"\s]/g, ""));
  return Number.isFinite(n) && /\d/.test(s) ? n : undefined;
}
function compareValues(a: string, b: string): number {
  const na = numeric(a), nb = numeric(b);
  if (na != null && nb != null) return na - nb;
  return a.localeCompare(b);
}

export type SearchParams = Record<string, string | string[] | undefined>;
const all = (v: string | string[] | undefined) => (v == null ? [] : Array.isArray(v) ? v : [v]).filter((s) => s.trim() !== "");
const one = (v: string | string[] | undefined) => all(v)[0];

export interface ListingQuery {
  /** Facet id → selected values. */
  selected: Record<string, string[]>;
  priceMin?: number;
  priceMax?: number;
  sort: SortKey;
  page: number;
}

export function parseQuery(facets: { id: string; param: string }[], base: ListingBase, sp: SearchParams): ListingQuery {
  const selected: Record<string, string[]> = {};
  for (const f of facets) {
    const values = [...new Set(all(sp[f.param]))];
    if (values.length) selected[f.id] = values;
  }
  const price = (v?: string) => {
    const n = v == null ? NaN : Number(v.replace(/[$,]/g, ""));
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  const sortParam = one(sp.sort_by);
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? (sortParam as SortKey) : base.defaultSort;
  const page = Math.max(1, Math.floor(Number(one(sp.page)) || 1));
  return { selected, priceMin: price(one(sp[PRICE_MIN_PARAM])), priceMax: price(one(sp[PRICE_MAX_PARAM])), sort, page };
}

export interface FacetResult {
  config: { id: string; label: string; param: string };
  values: { value: string; count: number; active: boolean }[];
  activeCount: number;
}

export interface Listing<T = Unit> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  /** First and last position shown, 1-based ("1 - 12 of 39"). */
  from: number;
  to: number;
  facets: FacetResult[];
  /** Price range of the collection, for the price inputs' placeholders. */
  priceBounds?: { min: number; max: number };
}

function passes<T extends Listable>(unit: T, facets: Facet<T>[], q: ListingQuery, skipFacet?: string): boolean {
  for (const f of facets) {
    if (f.id === skipFacet) continue;
    const wanted = q.selected[f.id];
    if (!wanted) continue;
    const v = f.value(unit);
    if (v == null || !wanted.some((w) => norm(w) === norm(v))) return false;
  }
  if (q.priceMin != null && unit.price < q.priceMin) return false;
  if (q.priceMax != null && unit.price > q.priceMax) return false;
  return true;
}

function sortUnits<T extends Listable>(units: T[], sort: SortKey): T[] {
  const time = (u: T) => (u.listedAt ? Date.parse(u.listedAt) : 0);
  const by: Record<SortKey, ((a: T, b: T) => number) | null> = {
    manual: null,
    "title-ascending": (a, b) => a.title.localeCompare(b.title),
    "title-descending": (a, b) => b.title.localeCompare(a.title),
    "price-ascending": (a, b) => a.price - b.price,
    "price-descending": (a, b) => b.price - a.price,
    "created-ascending": (a, b) => time(a) - time(b),
    "created-descending": (a, b) => time(b) - time(a),
  };
  const cmp = by[sort];
  return cmp ? [...units].sort(cmp) : units;
}

/**
 * Filter, count, sort and page one collection. A filter's counts apply every other active
 * filter (as Shopify does), so a shopper can see what each choice would leave.
 */
export function buildListing<T extends Listable>(collectionUnits: T[], facetList: Facet<T>[], per: number, q: ListingQuery): Listing<T> {
  const facets: FacetResult[] = facetList.map((f) => {
    const wanted = (q.selected[f.id] ?? []).map(norm);
    const counts = new Map<string, number>();
    for (const u of collectionUnits) {
      const v = f.value(u);
      if (v != null && !counts.has(v)) counts.set(v, 0);
    }
    for (const u of collectionUnits) {
      const v = f.value(u);
      if (v != null && passes(u, facetList, q, f.id)) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    const values = [...counts.entries()]
      .map(([value, count]) => ({ value, count, active: wanted.includes(norm(value)) }))
      .filter((v) => v.count > 0 || v.active)
      .sort((a, b) => compareValues(a.value, b.value));
    return { config: { id: f.id, label: f.label, param: f.param }, values, activeCount: values.filter((v) => v.active).length };
  });

  const matched = sortUnits(collectionUnits.filter((u) => passes(u, facetList, q)), q.sort);
  const pages = Math.max(1, Math.ceil(matched.length / per));
  const page = Math.min(q.page, pages);
  const start = (page - 1) * per;
  const items = matched.slice(start, start + per);
  const prices = collectionUnits.map((u) => u.price).filter((p) => p > 0);
  return {
    items,
    total: matched.length,
    page,
    pages,
    from: items.length ? start + 1 : 0,
    to: start + items.length,
    facets,
    priceBounds: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : undefined,
  };
}

/** True when the query narrows the collection (used to keep filtered pages out of search results). */
export function isFiltered(q: ListingQuery): boolean {
  return Object.keys(q.selected).length > 0 || q.priceMin != null || q.priceMax != null;
}

/**
 * Build `?…` for the listing with one change applied. Page resets to 1 unless set.
 * The default sort is left out so plain collection URLs stay plain.
 */
export function listingHref(
  facets: { id: string; param: string }[],
  base: ListingBase,
  q: ListingQuery,
  change: { toggle?: { facet: string; value: string }; clearFacets?: boolean; clearPrice?: boolean; page?: number } = {},
): string {
  const params = new URLSearchParams();
  for (const f of facets) {
    if (change.clearFacets) break;
    let values = q.selected[f.id] ?? [];
    if (change.toggle?.facet === f.id) {
      const v = change.toggle.value;
      values = values.some((x) => norm(x) === norm(v)) ? values.filter((x) => norm(x) !== norm(v)) : [...values, v];
    }
    for (const v of values) params.append(f.param, v);
  }
  if (!change.clearFacets && !change.clearPrice) {
    if (q.priceMin != null) params.set(PRICE_MIN_PARAM, String(q.priceMin));
    if (q.priceMax != null) params.set(PRICE_MAX_PARAM, String(q.priceMax));
  }
  if (q.sort !== base.defaultSort) params.set("sort_by", q.sort);
  if (change.page && change.page > 1) params.set("page", String(change.page));
  const s = params.toString();
  return `${base.path}${s ? `?${s}` : ""}`;
}
