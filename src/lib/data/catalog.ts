/**
 * Reads models, model content, configurations, collections and package parts from the
 * Stryker trailer catalog (Supabase), with the publishable key. Read-only: the database only
 * lets this key see active models (and the parts of active packages) and public fields.
 *
 * Used when CATALOG_URL and CATALOG_KEY are set; otherwise the data layer uses sample JSON.
 * Inventory (units) never comes from here.
 */
import { cache } from "react";
import type { BuildPriceFile } from "@/lib/build-price/types";
import type { Model, ModelCard, ModelCollection, PackagePart } from "./types";

const URL_ = catalogUrl(process.env.CATALOG_URL);
const KEY = process.env.CATALOG_KEY?.trim();

/**
 * The catalog's base URL from CATALOG_URL, which may be a full URL, a bare host
 * ("xyz.supabase.co") or just the project id ("xyz"). Anything after the host is dropped.
 */
export function catalogUrl(raw: string | undefined): string | undefined {
  const found = raw?.match(/https:\/\/[a-z0-9-]+\.supabase\.co/i)?.[0];
  if (found) return found.toLowerCase();
  let v = raw?.trim().replace(/^["'`\s]+|["'`\s]+$/g, "");
  if (!v) return undefined;
  if (!/^https?:\/\//.test(v)) v = v.includes(".") ? `https://${v}` : `https://${v}.supabase.co`;
  try { return new URL(v).origin; } catch { return undefined; }
}
/** Seconds a catalog read is reused before it is fetched again. */
const REVALIDATE = 60;

export const catalogEnabled = Boolean(URL_ && KEY);

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    headers: { apikey: KEY!, Authorization: `Bearer ${KEY}` },
    next: { revalidate: REVALIDATE, tags: ["catalog"] },
  });
  if (!res.ok) throw new Error(`Catalog ${path.split("?")[0]}: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

type Row = Record<string, unknown>;
interface FeatureRow { title: string | null; description: string | null; media_url: string | null; media_type: string | null; media_width: number | null; media_height: number | null; media_alt: string | null }
interface ModelRow {
  handle: string; title: string; model_code: string | null; category: string | null; pull_type: string | null;
  template: string | null; inventory_collection: string | null; build_price_key: string | null; package: Model["package"] | null;
  glances: Model["glances"] | null; description: string | null; featured_video: string | null; status: string; shopify_product_id: string | null; listed_at: string | null;
  brands: { name: string; logo_url: string | null; brand_colors: { name: string; hex: string; sort: number }[] | null } | null;
  colors: string[] | null;
  model_variants: {
    id: string; title: string; sku: string | null; length_ft: number | null; price: number | null; compare_at_price: number | null; sort: number;
    config_code: string | null; axle_package: string | null; platform: string | null; axle_rating_lbs: number | null; axle_count: number | null;
    tire_ply: number | null; payload_lbs: number | null; gvwr_lbs: number | null; width_in: number | null; cubic_yards: number | null; active: boolean | null;
  }[];
  model_options: { name: string; details: string | null; kind: "included" | "addon"; price: number | null; config_codes: string[] | null; sort: number }[];
  model_images: { url: string; width: number | null; height: number | null; alt: string | null; sort: number }[];
  model_spec_groups: { title: string; is_options: boolean; rows: { label: string; value: string }[]; sort: number }[];
  model_feature_items: { sort: number; features: FeatureRow | null }[];
}
interface GroupRow { label: string; model_codes: string[] | null; video_url: string | null; feature_group_items: { sort: number; features: FeatureRow | null }[] }

const MODEL_SELECT = [
  "handle,title,model_code,category,pull_type,template,inventory_collection,build_price_key,package,glances,description,featured_video,status,shopify_product_id,listed_at,colors",
  "brands(name,logo_url,brand_colors(name,hex,sort))",
  // Public fields only (never cost): price is the selling price.
  "model_variants(id,title,sku,length_ft,price,compare_at_price,sort,config_code,axle_package,platform,axle_rating_lbs,axle_count,tire_ply,payload_lbs,gvwr_lbs,width_in,cubic_yards,active)",
  "model_options(name,details,kind,price,config_codes,sort)",
  "model_images(url,width,height,alt,sort)",
  "model_spec_groups(title,is_options,rows,sort)",
  "model_feature_items(sort,features(title,description,media_url,media_type,media_width,media_height,media_alt))",
].join(",");

const num = (n: number | string | null) => (n == null ? undefined : Number(n));
const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort;

function toCard(f: FeatureRow): ModelCard {
  return {
    title: f.title ?? "",
    description: f.description ?? "",
    image: f.media_url && f.media_type !== "video"
      ? { url: f.media_url, width: f.media_width ?? 800, height: f.media_height ?? 600, alt: f.media_alt ?? undefined }
      : undefined,
  };
}

/** A model's feature cards: its own list, else the first content group (by label) that lists its model code. As in the catalog preview. */
function cardsFor(m: ModelRow, groups: GroupRow[]) {
  const own = [...m.model_feature_items].sort(bySort).flatMap((x) => (x.features ? [toCard(x.features)] : []));
  const group = m.model_code ? groups.find((g) => g.model_codes?.includes(m.model_code!)) : undefined;
  const cards = own.length ? own : (group?.feature_group_items ?? []).slice().sort(bySort).flatMap((x) => (x.features ? [toCard(x.features)] : []));
  return { cards, video: m.featured_video || group?.video_url || undefined };
}

function toModel(m: ModelRow, groups: GroupRow[]): Model {
  const { cards, video } = cardsFor(m, groups);
  return {
    handle: m.handle,
    title: m.title,
    brand: m.brands?.name,
    brandLogo: m.brands?.logo_url ?? undefined,
    model: m.model_code ?? undefined,
    category: m.category ?? undefined,
    pullType: m.pull_type ?? undefined,
    inventoryCollection: m.inventory_collection ?? undefined,
    leadFormRef: m.shopify_product_id ?? undefined,
    buildPrice: m.build_price_key ?? undefined,
    template: m.template ?? undefined,
    listedAt: m.listed_at ?? undefined,
    glances: m.glances ?? [],
    description: m.description ?? undefined,
    variants: [...m.model_variants].filter((v) => v.active !== false).sort(bySort).map((v) => ({
      id: v.id, title: v.title, sku: v.sku ?? undefined, length: v.length_ft == null ? undefined : Number(v.length_ft), price: Number(v.price ?? 0),
      configCode: v.config_code ?? undefined, axlePackage: v.axle_package ?? undefined, platform: v.platform ?? undefined,
      axleRatingLbs: num(v.axle_rating_lbs), axleCount: num(v.axle_count), tirePly: num(v.tire_ply),
      payloadLbs: num(v.payload_lbs), gvwrLbs: num(v.gvwr_lbs), widthIn: num(v.width_in), cubicYards: num(v.cubic_yards), compareAtPrice: num(v.compare_at_price),
    })),
    // The model's picks, in the brand's order; a pick missing from the brand's list is not shown.
    colors: [...(m.brands?.brand_colors ?? [])].sort(bySort).filter((c) => m.colors?.includes(c.name)).map((c) => ({ name: c.name, hex: c.hex })),
    options: [...(m.model_options ?? [])].sort(bySort).map((o) => ({
      name: o.name, details: o.details ?? undefined, kind: o.kind, price: o.price == null ? undefined : Number(o.price), configCodes: o.config_codes ?? [],
    })),
    details: [...m.model_spec_groups].sort(bySort).map((g) => ({ title: g.title, options: g.is_options, rows: g.rows ?? [] })),
    images: [...m.model_images].sort(bySort).map((i) => ({ url: i.url, width: i.width ?? 1200, height: i.height ?? 900, alt: i.alt ?? undefined })),
    package: m.package ?? undefined,
    cards,
    video,
  };
}

/** Active models only: draft part models have no page of their own yet. One request for all, reused for REVALIDATE seconds. */
export const catalogModels = cache(async (): Promise<Model[]> => {
  const [models, groups] = await Promise.all([
    rest<ModelRow[]>(`models?select=${MODEL_SELECT}&status=eq.active&order=handle`),
    catalogFeatureGroups(),
  ]);
  return models.map((m) => toModel(m, groups));
});

/** Feature content groups (cards and a video per model code). */
const catalogFeatureGroups = cache(async (): Promise<GroupRow[]> =>
  rest<GroupRow[]>("feature_groups?select=label,model_codes,video_url,feature_group_items(sort,features(title,description,media_url,media_type,media_width,media_height,media_alt))&order=label"));

const codeKey = (c: string) => c.toUpperCase().replace(/[-\s]+/g, " ").trim();

/**
 * Feature cards and video for an inventory unit, from the content group that lists its model code ("HRD", "LPT BP"),
 * as the live inventory pages show them. A code without its pull ("HZ7") also tries "HZ7 GN" / "HZ7 BP" from the pull type.
 */
export async function catalogUnitFeatures(model: string, pullType?: string): Promise<{ cards: ModelCard[]; video?: string } | undefined> {
  const pull = /gooseneck/i.test(pullType ?? "") ? "GN" : /bumper/i.test(pullType ?? "") ? "BP" : /pintle/i.test(pullType ?? "") ? "PH" : "";
  const want = [codeKey(model), pull && !new RegExp(`\\b${pull}$`).test(codeKey(model)) ? `${codeKey(model)} ${pull}` : ""].filter(Boolean);
  const groups = await catalogFeatureGroups();
  for (const w of want) {
    const g = groups.find((x) => x.model_codes?.some((c) => codeKey(c) === w));
    if (g) {
      const cards = g.feature_group_items.slice().sort(bySort).flatMap((x) => (x.features ? [toCard(x.features)] : []));
      return { cards, video: g.video_url ?? undefined };
    }
  }
  return undefined;
}

export const catalogCollections = cache(async (): Promise<ModelCollection[]> =>
  (await rest<{ data: ModelCollection }[]>("model_collections?select=data")).map((r) => r.data));

export const catalogBuildPrice = cache(async (key: string): Promise<BuildPriceFile | undefined> =>
  (await rest<{ data: BuildPriceFile }[]>(`build_price_files?select=data&key=eq.${encodeURIComponent(key)}`))[0]?.data);

export const catalogPackageParts = cache(async (): Promise<PackagePart[]> =>
  (await rest<Row[]>("package_parts?select=handle,title,build_price_key,variants")).map((p) => ({
    handle: p.handle as string,
    title: p.title as string,
    buildPrice: p.build_price_key as string,
    variants: (p.variants as PackagePart["variants"]) ?? [],
  })));
