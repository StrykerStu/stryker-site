/**
 * Public unit data: the only fields the storefront may hold.
 * Anything not listed here (dealer cost, unit cost, margin, rebate, tariff,
 * freight, TU numbers, Trailer Ops data) must never enter this repo.
 */
export const UNIT_STATUSES = ["In Stock", "On Order", "In Transit", "Sold"] as const;
export type UnitStatus = (typeof UNIT_STATUSES)[number];

export interface UnitImage {
  url: string;
  width: number;
  height: number;
  alt?: string;
}

export interface Unit {
  /** URL handle: /products/{handle}. Kept from Shopify so links don't break. */
  handle: string;
  /** Last 6 of the VIN: the unit's identity. Missing for units without a VIN yet (bins, on order). */
  vin6?: string;
  title: string;
  /** PRO "Upgrades", shown as the card subtitle. */
  upgrades?: string;
  brand?: string;
  category?: string;
  condition?: "New" | "Used" | "Pre-Owned";
  status: UnitStatus;
  /** PRO arriving-soon flag: an On Order / In Transit unit due within 4 weeks. */
  arrivingSoon?: boolean;
  /** Lot as PRO names it (`location_data`); resolve with `findLot`. */
  location: string;
  /** Public prices only, in dollars. */
  price: number;
  compareAtPrice?: number;
  closeout?: boolean;
  /** Free text badge set in PRO (`custom_badge_text`). */
  badge?: string;
  /** Monthly payment line from PRO, e.g. "$289/mo". Shown as given. */
  monthlyPayment?: string;
  lengthFt?: number;
  /**
   * Card specs ("glances"), in display order, at most 6. The exporter resolves the
   * category's glance group (Shopify metaobject `templates_glance_groups`) into these.
   */
  glances?: { label: string; value: string; icon?: string }[];
  images: UnitImage[];
}

/** Field whitelist for exporters: copy only these keys from PRO/Shopify records. */
export const PUBLIC_UNIT_FIELDS = [
  "handle", "vin6", "title", "upgrades", "brand", "category", "condition", "status",
  "arrivingSoon", "location", "price", "compareAtPrice", "closeout", "badge",
  "monthlyPayment", "lengthFt", "glances", "images",
] as const satisfies readonly (keyof Unit)[];

export function pickPublicUnitFields(record: Record<string, unknown>): Partial<Unit> {
  const out: Record<string, unknown> = {};
  for (const key of PUBLIC_UNIT_FIELDS) if (key in record) out[key] = record[key];
  return out as Partial<Unit>;
}
