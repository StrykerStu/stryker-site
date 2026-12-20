import { configsFile, configsOf } from "@/lib/build-price/fromConfigs";
/**
 * The one data layer every page reads through.
 * Models, collections, price files and package parts: the trailer catalog when CATALOG_URL and
 * CATALOG_KEY are set (see catalog.ts), else sample JSON. Units, pages and policies: sample JSON
 * in data/sample/ until the StrykerPRO read API, same signatures.
 */
import type { DealerConfig, Lot } from "@/lib/dealers/types";
import type { BuildPriceFile } from "@/lib/build-price/types";
import type { Model, ModelCollection, ModelPackage, PackagePart, Policy, SitePage, Unit } from "./types";
import strykerUnits from "../../../data/sample/stryker/units.json";
import strykerModels from "../../../data/sample/stryker/models.json";
import strykerModelCollections from "../../../data/sample/stryker/model-collections.json";
import strykerPages from "../../../data/sample/stryker/pages.json";
import strykerPolicies from "../../../data/sample/stryker/policies.json";
import bpHznFhzGn from "../../../data/sample/stryker/build-price/hzn-fhz-gn.json";
import bpHznHetBp from "../../../data/sample/stryker/build-price/hzn-het-bp.json";
import bpHznHetGn from "../../../data/sample/stryker/build-price/hzn-het-gn.json";
import bpHznHz7Gn from "../../../data/sample/stryker/build-price/hzn-hz7-gn.json";
import bpStrSctGn from "../../../data/sample/stryker/build-price/str-sct-gn.json";
import bpHznEdzStd from "../../../data/sample/stryker/build-price/hzn-edz-std.json";
import bpHznHdzStd from "../../../data/sample/stryker/build-price/hzn-hdz-std.json";
import bpHznHrdGn from "../../../data/sample/stryker/build-price/hzn-hrd-gn.json";
import bpHznHrdPh from "../../../data/sample/stryker/build-price/hzn-hrd-ph.json";
import bpHznRdzBp from "../../../data/sample/stryker/build-price/hzn-rdz-bp.json";
import bpHznRdzGn from "../../../data/sample/stryker/build-price/hzn-rdz-gn.json";
import bpStrBinStd from "../../../data/sample/stryker/build-price/str-bin-std.json";
import bpStrSr1Bp from "../../../data/sample/stryker/build-price/str-sr1-bp.json";
import bpStrSr1Gn from "../../../data/sample/stryker/build-price/str-sr1-gn.json";
import strykerPackageParts from "../../../data/sample/stryker/package-parts.json";
import defaultPolicies from "../../../data/sample/default/policies.json";
import trailMaxxWestPolicies from "../../../data/sample/trailmaxx-west/policies.json";
import { catalogBuildPrice, catalogCollections, catalogEnabled, catalogModels, catalogPackageParts, catalogUnitFeatures } from "./catalog";

const SAMPLE_UNITS: Record<string, Unit[]> = {
  stryker: (strykerUnits as Unit[]).map((u) => ({ ...u, title: scrubCopy(u.title), upgrades: scrubCopy(u.upgrades), description: scrubCopy(u.description), specs: scrubCopy(u.specs), glances: scrubCopy(u.glances) })),
};
const SAMPLE_MODELS: Record<string, Model[]> = {
  stryker: strykerModels as Model[],
};
const SAMPLE_MODEL_COLLECTIONS: Record<string, ModelCollection[]> = {
  stryker: strykerModelCollections as ModelCollection[],
};
const SAMPLE_PAGES: Record<string, SitePage[]> = {
  stryker: strykerPages as SitePage[],
};
const SAMPLE_POLICIES: Record<string, Policy[]> = {
  stryker: strykerPolicies as Policy[],
  default: defaultPolicies as Policy[],
  "trailmaxx-west": trailMaxxWestPolicies as Policy[],
};
const SAMPLE_BUILD_PRICE: Record<string, Record<string, unknown>> = {
  stryker: { "hzn-fhz-gn": bpHznFhzGn, "hzn-het-bp": bpHznHetBp, "hzn-het-gn": bpHznHetGn, "hzn-hz7-gn": bpHznHz7Gn, "str-sct-gn": bpStrSctGn,
    "hzn-edz-std": bpHznEdzStd, "hzn-hdz-std": bpHznHdzStd, "hzn-hrd-gn": bpHznHrdGn, "hzn-hrd-ph": bpHznHrdPh, "hzn-rdz-bp": bpHznRdzBp, "hzn-rdz-gn": bpHznRdzGn, "str-bin-std": bpStrBinStd, "str-sr1-bp": bpStrSr1Bp, "str-sr1-gn": bpStrSr1Gn },
};
const SAMPLE_PACKAGE_PARTS: Record<string, PackagePart[]> = {
  stryker: strykerPackageParts as PackagePart[],
};

/**
 * Supplier brand names that must not appear in copy (HANDOFF). Exporters strip them;
 * this is the last line of defence for anything that slips through.
 */
export function scrubCopy<T>(value: T): T {
  if (typeof value === "string") return value.replace(/\b(Dexter|Apex)\b\s*/gi, "").replace(/\s{2,}/g, " ").trim() as T;
  if (Array.isArray(value)) return value.map(scrubCopy) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubCopy(v)])) as T;
  return value;
}

/**
 * A unit's text with its supplier name swapped for the shown brand ("Ascend SCT" → "Stryker SCT"). `brand` keeps
 * the recorded name: the roll off package rules match on it, and unit cards and pages show it through brandLabel.
 */
function relabel(dealer: DealerConfig, u: Unit): Unit {
  const shown = u.brand && dealer.rollOff?.brandLabels?.[u.brand];
  if (!shown) return u;
  const re = new RegExp(`\\b${u.brand}\\b`, "g");
  const fix = (t?: string) => t?.replace(re, shown);
  return { ...u, title: fix(u.title)!, description: fix(u.description) };
}

/** Units for listings: sold units are left out unless asked for. */
export async function getUnits(dealer: DealerConfig, opts: { includeSold?: boolean } = {}): Promise<Unit[]> {
  const all = (SAMPLE_UNITS[dealer.id] ?? []).map((u) => relabel(dealer, u));
  return opts.includeSold ? all : all.filter((u) => u.status !== "Sold");
}

export async function getUnit(dealer: DealerConfig, handle: string): Promise<Unit | undefined> {
  return (await getUnits(dealer, { includeSold: true })).find((u) => u.handle === handle);
}

/** The dealer's models: the catalog (or sample models), kept to `catalogBrands` and `brandModels` when set. */
export async function getModels(dealer: DealerConfig): Promise<Model[]> {
  let all = catalogEnabled ? await catalogModels() : SAMPLE_MODELS[dealer.id] ?? [];
  if (dealer.catalogBrands) {
    const brands = new Set(dealer.catalogBrands.map((b) => b.toLowerCase()));
    all = all.filter((m) => !!m.brand && brands.has(m.brand.toLowerCase()));
  }
  if (dealer.brandModels) {
    const only = new Map(Object.entries(dealer.brandModels).map(([b, hs]) => [b.toLowerCase(), new Set(hs)]));
    all = all.filter((m) => { const keep = only.get(m.brand?.toLowerCase() ?? ""); return !keep || keep.has(m.handle); });
  }
  return all;
}

/** Model listings this dealer can show: with `catalogBrands` set, only those holding at least one of its models. */
async function dealerCollections(dealer: DealerConfig): Promise<ModelCollection[]> {
  const titles = dealer.modelCollectionTitles ?? {};
  const rename = <T extends { handle: string; title: string }>(c: T): T => (titles[c.handle] ? { ...c, title: titles[c.handle] } : c);
  const all = ((catalogEnabled ? await catalogCollections() : SAMPLE_MODEL_COLLECTIONS[dealer.id]) ?? [])
    .map((c) => ({ ...rename(c), children: c.children?.map(rename) }));
  if (!dealer.catalogBrands && !dealer.brandModels) return all;
  const mine = new Set((await getModels(dealer)).map((m) => m.handle));
  const byHandle = new Map(all.map((c) => [c.handle, c]));
  const has = (c: ModelCollection, depth = 0): boolean =>
    (c.models ?? []).some((h) => mine.has(h)) ||
    (depth < 3 && (c.children ?? []).some((ch) => { const x = byHandle.get(ch.handle); return !!x && has(x, depth + 1); }));
  return all.filter((c) => has(c));
}

export async function getModel(dealer: DealerConfig, handle: string): Promise<Model | undefined> {
  const m = (await getModels(dealer)).find((x) => x.handle === handle);
  return m && scrubCopy(m);
}

export async function getModelCollection(dealer: DealerConfig, handle: string): Promise<ModelCollection | undefined> {
  const all = await dealerCollections(dealer);
  return all.find((c) => c.handle === handle);
}

/** The first hub whose child grids list the model (the live breadcrumb's "Deckover Models"), if any. */
export async function getModelHub(dealer: DealerConfig, handle: string): Promise<ModelCollection | undefined> {
  const all = await dealerCollections(dealer);
  const byHandle = new Map(all.map((c) => [c.handle, c]));
  return all.find((c) => c.kind === "hub" && (c.children ?? []).some((ch) => byHandle.get(ch.handle)?.models?.includes(handle)));
}

/**
 * The breadcrumb collection for a model page: the hub's grid named for the model's category when there is one
 * ("Container Tilt" → Container Tilt Models), else the hub itself (Deckover Models).
 */
export async function getModelCrumb(dealer: DealerConfig, model: { handle: string; category?: string }): Promise<{ handle: string; title: string } | undefined> {
  const hub = await getModelHub(dealer, model.handle);
  if (!hub) return undefined;
  const all = await dealerCollections(dealer);
  const cat = model.category?.toLowerCase();
  const grid = cat ? (hub.children ?? []).map((ch) => all.find((c) => c.handle === ch.handle))
    .find((c) => c && c.models?.includes(model.handle) && c.title.toLowerCase().startsWith(cat)) : undefined;
  return grid ? { handle: grid.handle, title: grid.title } : { handle: hub.handle, title: hub.title };
}

/** A grid's models in the collection's own order (unknown handles are skipped). */
export async function getCollectionModels(dealer: DealerConfig, col: ModelCollection): Promise<Model[]> {
  const all = await getModels(dealer);
  return (col.models ?? []).flatMap((h) => {
    const m = all.find((x) => x.handle === h);
    return m ? [scrubCopy(m)] : [];
  });
}

/** A model's build-and-price file (retail prices only). */
export async function getBuildPrice(dealer: DealerConfig, key: string): Promise<BuildPriceFile | undefined> {
  const f = catalogEnabled ? await catalogBuildPrice(key) : SAMPLE_BUILD_PRICE[dealer.id]?.[key];
  return f ? scrubCopy(f as unknown as BuildPriceFile) : undefined;
}

/** A package's parts with their price files; parts without a price file are left out. */
export async function getPackage(dealer: DealerConfig, pkg: ModelPackage) {
  const parts = catalogEnabled ? await catalogPackageParts() : SAMPLE_PACKAGE_PARTS[dealer.id] ?? [];
  const load = async (handle: string) => {
    // A catalog model with configurations (roll off bases and bins): its configs are the part's variants.
    const model = catalogEnabled ? await getModel(dealer, handle) : undefined;
    if (model && configsOf(model).length) {
      const palette = model.colors?.length ? model.colors.map((c): [string, string] => [c.name, c.hex]) : dealer.productPage.buildV2.palette;
      const file = configsFile(model, palette);
      const variants = configsOf(model).map((c) => ({ sku: c.configCode, length: c.length!, price: c.price, compareAtPrice: c.compareAtPrice }));
      if (file) return { part: { handle: model.handle, title: model.title, buildPrice: "", variants }, file };
    }
    const part = parts.find((p) => p.handle === handle);
    const file = part && (await getBuildPrice(dealer, part.buildPrice));
    return part && file ? { part: scrubCopy(part), file } : undefined;
  };
  const trailers = (await Promise.all(pkg.trailers.map(async (t) => {
    const x = await load(t.part);
    return x ? { label: t.label, ...x } : undefined;
  }))).filter((t) => t !== undefined);
  const bin = pkg.bin ? await load(pkg.bin) : undefined;
  return { trailers, bin };
}
export type LoadedPackage = Awaited<ReturnType<typeof getPackage>>;

/** Units of a model when it has no inventory collection: same model code (first word) and pull type. */
export async function getModelUnits(dealer: DealerConfig, model: Model): Promise<Unit[]> {
  const code = model.model?.split(/\s+/)[0]?.toLowerCase();
  if (!code) return [];
  return (await getUnits(dealer)).filter(
    (u) => u.model?.split(/\s+/)[0]?.toLowerCase() === code &&
      (!model.pullType || !u.pullType || u.pullType === model.pullType),
  );
}

/** Feature cards and video for an inventory unit's model code, from the catalog's content groups (live inventory pages show them). */
export async function getUnitFeatures(unit: Unit) {
  if (!catalogEnabled || !unit.model) return undefined;
  return catalogUnitFeatures(unit.model, unit.pullType);
}

/** Inventory units most like this one, as the live "You might also like": same model and length, then same model,
 * then same type and length, then same type. */
export function relatedUnits(unit: Unit, all: Unit[], n = 4): Unit[] {
  const code = (u: Unit) => u.model?.toUpperCase().replace(/[-\s]+/g, " ").trim();
  const score = (u: Unit) =>
    (code(u) && code(u) === code(unit) ? 4 : 0) + (u.category === unit.category ? 2 : 0) + (u.lengthFt && u.lengthFt === unit.lengthFt ? 1 : 0);
  return all
    .filter((u) => u.handle !== unit.handle && u.category === unit.category)
    .map((u) => ({ u, s: score(u) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.u);
}

/** Match a unit's `location` (e.g. "Alabama", "Eloy, AZ") to one of the dealer's lots. */
export function findLot(dealer: DealerConfig, location: string): Lot | undefined {
  const key = location.trim().toLowerCase();
  return dealer.lots.find(
    (l) => l.id === key || l.name.toLowerCase() === key || l.aliases?.some((a) => a.toLowerCase() === key),
  );
}

/** A page at /pages/{handle} (handles are matched case-insensitively, as Shopify does). */
export async function getPage(dealer: DealerConfig, handle: string): Promise<SitePage | undefined> {
  const page = (SAMPLE_PAGES[dealer.id] ?? []).find((p) => p.handle === handle.toLowerCase());
  return page && scrubCopy(page);
}

export async function getPages(dealer: DealerConfig): Promise<SitePage[]> {
  return scrubCopy(SAMPLE_PAGES[dealer.id] ?? []);
}

export async function getPolicy(dealer: DealerConfig, handle: string): Promise<Policy | undefined> {
  const policy = (SAMPLE_POLICIES[dealer.id] ?? []).find((p) => p.handle === handle.toLowerCase());
  return policy && scrubCopy(policy);
}

export async function getPolicies(dealer: DealerConfig): Promise<Policy[]> {
  return SAMPLE_POLICIES[dealer.id] ?? [];
}

export type { LocationInfo, Model, ModelCard, ModelCollection, ModelPackage, PackagePart, Policy, SitePage, Unit } from "./types";
