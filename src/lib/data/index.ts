/**
 * The one data layer every page reads through.
 * Today: sample JSON in data/sample/. Later: the StrykerPRO read API, same signatures.
 */
import type { DealerConfig, Lot } from "@/lib/dealers/types";
import type { BuildPriceFile } from "@/lib/build-price/types";
import type { Model, ModelCollection, Policy, SitePage, Unit } from "./types";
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
};
const SAMPLE_BUILD_PRICE: Record<string, Record<string, unknown>> = {
  stryker: { "hzn-fhz-gn": bpHznFhzGn, "hzn-het-bp": bpHznHetBp, "hzn-het-gn": bpHznHetGn, "hzn-hz7-gn": bpHznHz7Gn, "str-sct-gn": bpStrSctGn },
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

/** Units for listings: sold units are left out unless asked for. */
export async function getUnits(dealer: DealerConfig, opts: { includeSold?: boolean } = {}): Promise<Unit[]> {
  const all = SAMPLE_UNITS[dealer.id] ?? [];
  return opts.includeSold ? all : all.filter((u) => u.status !== "Sold");
}

export async function getUnit(dealer: DealerConfig, handle: string): Promise<Unit | undefined> {
  return (await getUnits(dealer, { includeSold: true })).find((u) => u.handle === handle);
}

export async function getModels(dealer: DealerConfig): Promise<Model[]> {
  return SAMPLE_MODELS[dealer.id] ?? [];
}

export async function getModel(dealer: DealerConfig, handle: string): Promise<Model | undefined> {
  const m = (await getModels(dealer)).find((x) => x.handle === handle);
  return m && scrubCopy(m);
}

export async function getModelCollection(dealer: DealerConfig, handle: string): Promise<ModelCollection | undefined> {
  return SAMPLE_MODEL_COLLECTIONS[dealer.id]?.find((c) => c.handle === handle);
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
  const f = SAMPLE_BUILD_PRICE[dealer.id]?.[key];
  return f ? scrubCopy(f as unknown as BuildPriceFile) : undefined;
}

/** Units of a model when it has no inventory collection: same model code (first word) and pull type. */
export async function getModelUnits(dealer: DealerConfig, model: Model): Promise<Unit[]> {
  const code = model.model?.split(/\s+/)[0]?.toLowerCase();
  if (!code) return [];
  return (await getUnits(dealer)).filter(
    (u) => u.model?.split(/\s+/)[0]?.toLowerCase() === code &&
      (!model.pullType || !u.pullType || u.pullType === model.pullType),
  );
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

export type { LocationInfo, Model, ModelCollection, Policy, SitePage, Unit } from "./types";
