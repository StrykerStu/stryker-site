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
  /** Live page template; "inventory-rolloff" opens the roll off package builder (this unit plus bins). */
  template?: string;
  /**
   * A package listed as one product (Shopify `custom.stryker_bundle_*`): the base trailer's own title and price,
   * and the handles of the bins it is built with. While every one of them is picked, the package sells at `price`.
   */
  bundle?: { trailerTitle: string; trailerPrice: number; bins: string[] };
}

/** Field whitelist for exporters: copy only these keys from PRO/Shopify records. */
export const PUBLIC_UNIT_FIELDS = [
  "handle", "vin6", "vin", "stockNumber", "year", "color", "title", "upgrades", "brand", "model", "category",
  "tags", "pullType", "axles", "axleCapacity", "rampType", "listedAt",
  "condition", "status", "arrivingSoon", "arrivalDate", "location", "price", "compareAtPrice", "closeout",
  "badge", "monthlyPayment", "lengthFt", "glances", "specs", "description", "inventoryCollection",
  "leadFormRef", "images", "template", "bundle",
] as const satisfies readonly (keyof Unit)[];

export function pickPublicUnitFields(record: Record<string, unknown>): Partial<Unit> {
  const out: Record<string, unknown> = {};
  for (const key of PUBLIC_UNIT_FIELDS) if (key in record) out[key] = record[key];
  return out as Partial<Unit>;
}

/**
 * A model (build-to-order product line), e.g. "Horizon HET Gooseneck Tilt Trailer".
 * Public data only: retail list prices and the spec sheet shown on the live page.
 */
export interface ModelVariant {
  id: string;
  /** As shown, e.g. "20'". */
  title: string;
  sku?: string;
  length?: number;
  /** Retail list price in dollars. */
  price: number;
  /** Configuration fields (catalog configs, from PRO): the model page builds its choices from these. */
  configCode?: string;
  /** As shown, with tires, e.g. "(2) 7K Axles, 14 ply tires". */
  axlePackage?: string;
  platform?: string;
  axleRatingLbs?: number;
  axleCount?: number;
  tirePly?: number;
  payloadLbs?: number;
  gvwrLbs?: number;
  widthIn?: number;
  /** Capacity in cubic yards (roll off bins). */
  cubicYards?: number;
  /** MSRP (PRO Fixed MSRP), when set. */
  compareAtPrice?: number;
}

/** An option on a model: "included" comes with the build (ticked, locked); "addon" is optional at its price. */
export interface ModelOption {
  name: string;
  details?: string;
  kind: "included" | "addon";
  price?: number;
  /** Config codes it applies to; empty = all. */
  configCodes: string[];
}

export interface SpecGroup {
  title: string;
  /** True for the "Options" spec groups (available upgrades), false for standard specs. */
  options: boolean;
  rows: { label: string; value: string }[];
}

export interface Model {
  handle: string;
  title: string;
  brand?: string;
  /** Manufacturer model code, e.g. "HET" or "HZ7 GN". */
  model?: string;
  category?: string;
  pullType?: string;
  /** Collection listing in-stock units of this model. */
  inventoryCollection?: string;
  /** See Unit.leadFormRef. */
  leadFormRef?: string;
  /** Key of the model's build-and-price file (first three SKU parts, lowercased); none = specs and quote only. */
  buildPrice?: string;
  /** Live page template, e.g. "build-and-price-line", "product-line-specs", "build-package". */
  template?: string;
  /** ISO date the model was published. Drives the "Date" sorts. */
  listedAt?: string;
  /** Card specs in display order ("Pull type", "GVWR", "Trailer Type", "Length", "Payload", "Axles", "Axle Capacity", "Height"). */
  glances?: { label: string; value: string }[];
  variants: ModelVariant[];
  /** Paint colors the model is offered in (picked from its brand's list), in the brand's order. hex only draws the swatch. */
  colors?: { name: string; hex: string }[];
  /** Options (catalog), for models built from configurations. */
  options?: ModelOption[];
  details: SpecGroup[];
  images: UnitImage[];
  seo?: { title?: string; description?: string };
  /** Package builder (live `build-package*` templates): a trailer per hitch plus matching bins. */
  package?: ModelPackage;
  /** Feature cards (catalog content blocks), in order. */
  cards?: ModelCard[];
  /** Featured video (YouTube link). */
  video?: string;
  /** Intro paragraph above Product Details. */
  description?: string;
  /** Brand logo: the card photo when a card has none. */
  brandLogo?: string;
}

/** A feature card: photo, title and a short text. */
export interface ModelCard {
  title: string;
  description: string;
  image?: UnitImage;
}

/** A roll off package: one build-to-order trailer per hitch, plus 1 to `maxBins` bins built to the trailer's deck length. */
export interface ModelPackage {
  heading: string;
  subheading: string;
  /** Hitch choices in order; `part` is a PackagePart handle. */
  trailers: { label: string; part: string }[];
  bin?: string;
  maxBins: number;
  /** Shown under the bins step. */
  binNote?: string;
}

/** A build-to-order part a package is built from (a Shopify product the live templates name), public prices only. */
export interface PackagePart {
  handle: string;
  title: string;
  /** Build-and-price file key. */
  buildPrice: string;
  variants: { sku: string; length: number; price: number; compareAtPrice?: number }[];
}

export const PUBLIC_MODEL_FIELDS = [
  "handle", "title", "brand", "model", "category", "pullType", "inventoryCollection", "leadFormRef",
  "buildPrice", "template", "listedAt", "glances", "variants", "details", "images", "seo", "package",
  "cards", "video", "brandLogo", "description", "options", "colors",
] as const satisfies readonly (keyof Model)[];

/**
 * A model listing: a grid of models with filters ("Equipment Tilt Models"), or a hub
 * ("Deckover Models") that shows its child grids as tiles and sections.
 */
export interface ModelCollection {
  handle: string;
  title: string;
  kind: "grid" | "hub";
  description?: string;
  image?: { url: string; width: number; height: number };
  /** "View Models" / "Shop Inventory" switch; `current` marks this page. */
  crossLinks?: { text: string; href: string; current: boolean }[];
  defaultSort: "manual" | "title-ascending" | "title-descending" | "price-ascending" | "price-descending" | "created-ascending" | "created-descending";
  /** Grid: model handles in the collection's own order. */
  models?: string[];
  /** Hub: child grids in menu order. */
  children?: { title: string; handle: string }[];
  /** Hub: the matching inventory collection, for the inventory slider. */
  inventoryCollection?: string;
}

/** A lot's public details for its location page (live metaobject `locations_details`). */
export interface LocationInfo {
  /** Metaobject handle. */
  id: string;
  name: string;
  subheading?: string;
  banner?: { url: string; width: number; height: number };
  address?: string;
  phone?: string;
  email?: string;
  hours?: { weekdays?: string; weekend?: string };
  maps?: { google?: string; apple?: string };
  /** Google Maps embed URL for the "Visit Us Today" map. */
  mapEmbed?: string;
  social?: { facebook?: string; instagram?: string };
  /** Short rich text under the contact details. */
  detailsHtml?: string;
  reviews: { name: string; text: string }[];
  /** Inventory collection for this lot (only when it is one of ours). */
  collection?: string;
  /** In the live "Locations" list; other location pages stay reachable by URL. */
  active: boolean;
  /** Only in the locations list: the lot's own page. */
  page?: string;
}

/**
 * A page at /pages/{handle}. Content is copied from Shopify; HTML is sanitized when rendered.
 * - location: one lot (live templates `location-new`, `location`, `location-distribution-center`)
 * - locations: the lots list with the map (live `locations`)
 * - brand: a brand's models across the model grids (live `brand-landing-page`); `brand` is the lowercase brand name to match
 * - content: title and body only
 */
export type SitePage = {
  handle: string;
  title: string;
  updatedAt: string;
  seo?: { title?: string; description?: string };
} & (
  | { kind: "location"; bodyHtml: string; location: LocationInfo }
  | { kind: "locations"; subtitle: string; locations: LocationInfo[]; offices: { title: string; address?: string; phone?: string; maps?: { google?: string; apple?: string } }[] }
  | { kind: "brand"; brand: string }
  | { kind: "content"; bodyHtml: string }
  | ({ kind: "finance" } & FinancePage)
  | ({ kind: "service" } & ServicePage)
  | ({ kind: "about"; bodyHtml: string } & AboutPage)
  | ({ kind: "careers" } & CareersPage)
  /** A job post: the posting is served by the Jobly app in an iframe, as on live. */
  | { kind: "job"; embed: string }
  /** Unpublished or duplicate page that menus still link to (308 to `to`). */
  | { kind: "redirect"; to: string }
);

export interface PageImage {
  url: string;
  width: number;
  height: number;
}

/** The payment calculator's rules (live custom liquid on `page.zoho-approval`). */
export interface CalculatorConfig {
  price: number;
  fees: number;
  taxRates: number[];
  taxDefault: number;
  disclaimer: string;
  terms: number[];
  tiers: {
    id: string;
    label: string;
    apr?: number;
    /** Down payment must be at least this % of the total deal. */
    minDownPct?: number;
    /** Fixed down payment in dollars, or as a % of the total deal. */
    fixedDown?: number;
    fixedDownPct?: number;
    note?: string;
    /** Rent to own: payment = financed / divisor, by term in months (these replace `terms`). */
    divisors?: Record<string, number>;
  }[];
}

/** Pre-approval, business financing and calculator pages (live `page.zoho-approval`, `page.business-approval`). */
export interface FinancePage {
  form: { title: string; html: string; src: string; frameTitle: string };
  steps: { title: string; button: string; items: { text: string; title: string; titleImage?: PageImage; subtitle: string; features: string[] }[] };
  benefits: { heading: string; image: PageImage; items: { icon: PageImage; title: string; html: string }[] };
  cta: { heading: string; image: PageImage; text: string; button: string };
  lenders: (PageImage & { name: string | null })[];
  reviews: string[];
  calculator?: CalculatorConfig;
}

/** Customer service and parts request (live `page.customer-service`, `page.parts-request`): banner, details, help desk form. */
export interface ServicePage {
  banner: { title: string; subtitle: string };
  details?: { title: string; text: string; listTitle: string; items: { icon: PageImage; title: string }[] };
  form: { title: string; src: string; height: number };
}

/** About us (live `page.about-us`). */
export interface AboutPage {
  sections: { title: string; image: PageImage; imageSide: "left" | "right"; html: string }[];
  delivery: { title: string; subtitle: string };
  partnersHeading: string;
  finance: { heading: string; image: PageImage; html: string; options: string[]; button: { label: string; href: string } };
}

/** Careers (live `page.careers`): intro, then the Jobly job board. */
export interface CareersPage {
  hero: { heading: string; caption: string; image: PageImage; html: string };
  embed: string;
}

/** A store policy at /policies/{handle}. */
export interface Policy {
  handle: string;
  title: string;
  bodyHtml: string;
  updatedAt: string;
}
