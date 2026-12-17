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
  /** Last 6 of the VIN: the unit's identity. Missing for units without a VIN yet (bins, packages, on order). */
  vin6?: string;
  /** Full VIN, shown on the product page as the live site does. */
  vin?: string;
  /** Shown to shoppers as on the live site. Never used as an ID. */
  stockNumber?: string;
  year?: string;
  color?: string;
  title: string;
  /** PRO "Upgrades", shown as the card subtitle. */
  upgrades?: string;
  brand?: string;
  /** Manufacturer model code, e.g. "HET". */
  model?: string;
  /** Trailer type, e.g. "Equipment Tilt" (Shopify `custom.collection`). */
  category?: string;
  /**
   * Trailer-type tags that inventory collections match on, e.g. ["DO 7K SD", "Super Single Deckover"].
   * Public: the same tags the live store's collections use. Never PRO or Trailer Ops IDs.
   */
  tags?: string[];
  pullType?: string;
  axles?: number;
  /** As shown, e.g. "10,000". */
  axleCapacity?: string;
  rampType?: string;
  condition?: "New" | "Used" | "Pre-Owned";
  status: UnitStatus;
  /** PRO arriving-soon flag: an On Order / In Transit unit due within 4 weeks. Hides the ETA date. */
  arrivingSoon?: boolean;
  /** ISO date. Shown as "ETA" only while On Order / In Transit. */
  arrivalDate?: string;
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
  /** ISO date the unit was listed. Drives the "Date" sorts. */
  listedAt?: string;
  /**
   * Card specs ("glances"), in display order, at most 6. The exporter resolves the
   * category's glance group (Shopify metaobject `templates_glance_groups`) into these.
   */
  glances?: { label: string; value: string; icon?: string }[];
  /** Product page spec tiles, in display order. */
  specs?: { label: string; value: string }[];
  /** Short HTML from PRO. Rendered through `sanitizeHtml` (a small tag allowlist). */
  description?: string;
  /** Inventory collection a sold unit redirects to, e.g. "equipment-trailers-inventory". */
  inventoryCollection?: string;
  /**
   * What the quote form host (forms.strykertrailers.com) uses to look up the unit.
   * Today that is the Shopify product ID; the host needs to accept a PRO unit ID before cut-over.
   */
  leadFormRef?: string;
  images: UnitImage[];
}

/** Field whitelist for exporters: copy only these keys from PRO/Shopify records. */
export const PUBLIC_UNIT_FIELDS = [
  "handle", "vin6", "vin", "stockNumber", "year", "color", "title", "upgrades", "brand", "model", "category",
  "tags", "pullType", "axles", "axleCapacity", "rampType", "listedAt",
  "condition", "status", "arrivingSoon", "arrivalDate", "location", "price", "compareAtPrice", "closeout",
  "badge", "monthlyPayment", "lengthFt", "glances", "specs", "description", "inventoryCollection",
  "leadFormRef", "images",
] as const satisfies readonly (keyof Unit)[];

export function pickPublicUnitFields(record: Record<string, unknown>): Partial<Unit> {
  const out: Record<string, unknown> = {};
  for (const key of PUBLIC_UNIT_FIELDS) if (key in record) out[key] = record[key];
  return out as Partial<Unit>;
}
