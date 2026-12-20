import type { RollOffConfig } from "@/lib/dealers/types";
import type { Unit } from "@/lib/data/types";

/** One bin unit as the package builder shows it. */
export interface RollOffBin {
  handle: string;
  sku?: string;
  stock?: string;
  length: number;
  /** Wall height in feet, e.g. "4" (inches on the record are converted). */
  height: string;
  color?: string;
  brand: string;
  model?: string;
  upgrades?: string;
  status: string;
  price: number;
  compareAtPrice?: number;
  deck: boolean;
  image?: string;
}

export interface RollOffPackageData {
  trailer: {
    title: string; sku?: string; price: number; compareAtPrice?: number; length: number; location: string;
    status: string; stock?: string; spec: string; axle: number; brand: string; upgrades?: string[]; image?: { url: string; width: number; height: number };
  };
  bins: RollOffBin[];
  extension?: RollOffConfig["extension"];
  bundle?: { stock?: string; price: number; preset: string[] };
  maxBins: number;
}

const spec = (u: Unit, label: string) => u.specs?.find((s) => s.label === label)?.value;
const feet = (v?: string) => {
  const m = String(v ?? "").match(/^\s*(\d+(?:\.\d+)?)\s*(?:"|”|in)/i);
  return m ? String(+m[1] / 12) : String(v ?? "").replace(/['′\s]/g, "");
};

/**
 * The live inv-package snippet's data, from public unit fields: the base trailer (this unit; for a bundle, its
 * trailer's own title and price) and the bin units that fit it. A bin fits when it is at the same location, its
 * brand is allowed for the trailer's brand, it is not sold, and it matches the deck length (or is 14′ on a 16′
 * trailer that takes the 2′ extension). 6′ wall bins need 8K or 10K axles.
 */
export function rollOffPackage(cfg: RollOffConfig, unit: Unit, all: Unit[]): RollOffPackageData | null {
  const length = unit.lengthFt ?? 0;
  if (!length || !unit.location) return null;
  const label = (b?: string) => (b && cfg.brandLabels?.[b]) || b || "";
  const brand = unit.brand ?? "";
  const ok = new Set(cfg.brandRules[brand] ?? [brand]);
  const ext = cfg.extension && cfg.extension.brands.includes(brand) ? cfg.extension : undefined;
  const axc = Number(String(unit.axleCapacity ?? "").replace(/,000$/, "").replace(/,/g, "")) || 0;
  const axle = axc >= 1000 ? axc / 1000 : axc || (/10K/i.test(unit.title) ? 10 : /8K/i.test(unit.title) ? 8 : /7K/i.test(unit.title) ? 7 : 0);
  const lift = (spec(unit, "Lift Type") ?? "").toLowerCase();
  const gvwr = spec(unit, "GVWR");
  const parts = [unit.axleCapacity ? `(${unit.axles ?? 2}) ${String(unit.axleCapacity).replace(/,000$/, "")}K axles` : "", gvwr ? `${gvwr} lb GVWR` : ""].filter(Boolean);
  const specText = parts.join(" · ") + (lift.includes("telescop") ? " · Telescopic lift" : lift.includes("scissor") ? " · Scissor lift" : "");
  const base = unit.images.find((i) => !/\(package photo\)/i.test(i.alt ?? "")) ?? unit.images[0];

  const bins = all.filter((b) => {
    if (b.category !== cfg.binCategory || b.status === "Sold" || /sold|pending/i.test(b.status)) return false;
    if (b.location !== unit.location || !b.brand || !ok.has(b.brand)) return false;
    const L = b.lengthFt ?? 0;
    if (!(L === length || (ext && L === 14 && length === 16))) return false;
    const h = Number(feet(spec(b, "Height")));
    return !(axle && axle < 8 && h >= 6);
  }).map((b): RollOffBin => ({
    handle: b.handle,
    stock: b.stockNumber,
    length: b.lengthFt ?? 0,
    height: feet(spec(b, "Height")),
    color: b.color,
    brand: label(b.brand),
    model: b.model,
    upgrades: b.upgrades || (cfg.defaultUpgrade?.brands.includes(b.brand!) ? cfg.defaultUpgrade.text : undefined),
    status: b.status,
    price: b.price,
    compareAtPrice: b.compareAtPrice,
    deck: /deck/i.test(b.title) || (b.tags ?? []).includes("Roll Off Deck"),
    image: b.images[0]?.url,
  }));

  return {
    trailer: {
      title: unit.bundle?.trailerTitle ?? unit.title,
      price: unit.bundle?.trailerPrice || unit.price,
      compareAtPrice: unit.bundle ? undefined : unit.compareAtPrice,
      length, location: unit.location, status: unit.status, stock: unit.stockNumber,
      spec: specText, axle, brand: label(brand),
      // The unit's upgrades, shown in the Base Trailer box (owner, 1.39).
      upgrades: unit.upgrades?.split(",").map((s) => s.trim()).filter(Boolean),
      image: base && { url: base.url, width: base.width, height: base.height },
    },
    bins,
    extension: ext,
    bundle: unit.bundle ? { stock: unit.stockNumber, price: unit.price, preset: unit.bundle.bins } : undefined,
    maxBins: cfg.maxBins,
  };
}
