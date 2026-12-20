import type { DawnSettings } from "@/lib/theme/dawn";
import type { LayoutSettings } from "@/lib/theme/layout";

/** A sales lot. `id` is stable and used in URLs and filters. */
export interface Lot {
  id: string;
  name: string;
  city: string;
  state: string;
  address?: string;
  phone?: string;
  hours?: { weekdays?: string; weekend?: string };
  /** Other names PRO/Shopify use for this lot in `location_data`, e.g. "Alabama". */
  aliases?: string[];
  /** Inventory collection handle for this lot (sold units at this lot redirect here). */
  collection?: string;
  email?: string;
  /** The lot's own page (live: `page_link`). */
  page?: string;
}

/** A brand logo for "Brands We Carry" (live metaobjects `brands_with_image`). */
export interface BrandLogo {
  name: string;
  logo: { src: string; width: number; height: number };
  href: string;
}

/** One box of the "Delivery / Financing / Customer Service" row (live section `multibox-with-image`). */
export interface ServiceBox {
  title: string;
  image: { src: string; width: number; height: number };
  text?: string;
  phone?: string;
  button?: { label: string; href: string };
}

export interface ImageRef {
  src: string;
  width: number;
  height: number;
}

/** The home page (live `templates/index.json`). */
export interface HomeConfig {
  hero: {
    heading: string;
    text: string;
    /** 0–100, darkens the video so the text reads. */
    overlay: number;
    poster: ImageRef;
    /** Smallest first; the browser picks the first it can play. */
    video?: { src: string; width: number }[];
    buttons: { label: string; href: string; secondary?: boolean }[];
  };
  /** Model listings shown as category tiles, with their model counts. */
  categories: { title: string; handles: string[] };
  featuredHeading: string;
  testimonials: {
    heading: string;
    subheading: string;
    reviewUrl?: string;
    reviewLabel?: string;
    items: { name: string; text: string; avatar?: ImageRef }[];
  };
}

/** The blocks every location page shares (live template `page.location-new`). */
export interface LocationPageConfig {
  inventoryHeading: string;
  service: { heading: string; text: string; listTitle: string; items: { title: string; icon: ImageRef }[]; image: ImageRef };
  financing: { heading: string; text: string; button: { label: string; href: string }; note: string; image: ImageRef };
  /** Lender logos under the financing block; `name` is the alt text. */
  lenders: (ImageRef & { name?: string })[];
  reviews: { heading: string; subheading: string };
  visitHeading: string;
  careers: { heading: string; text: string; button: { label: string; href: string } };
}

export interface MenuLink {
  title: string;
  url: string;
  links?: MenuLink[];
}

export interface Financing {
  /** Annual rate used for the "est. $/mo" line, e.g. 0.0999. */
  apr: number;
  termMonths: number;
  downPaymentPct: number;
  disclaimer: string;
}

export interface Review {
  /** Some live review blocks have no name. */
  name?: string;
  text: string;
  business?: string;
  /** Reviewer photo (live home testimonials). */
  avatar?: { src: string; width: number; height: number };
}

/** Labels and blocks on the inventory product page (live: product_form_block / glance_block settings). */
export interface ProductPageConfig {
  labels: { msrp: string; savings: string; yourPrice: string; closeoutPrice: string; taxNote: string; upgrades: string; /** Under the package builder total. */ packageNote?: string };
  /** "Price. Qualify. Reserve. All online." block; omit to hide. */
  priceQualifyReserve?: { heading: string; steps: string[]; portalTitle: string; options: string[] };
  reviews: { heading: string; subheading: string; items: Review[] };
  /** Words and links of the `product-line-specs` model page. In the breadcrumb, "{brand}" is the model's brand (lowercased with dashes in `href`). */
  lineSpecs: {
    breadcrumb: { before: string; link: string; href: string; after: string }; inventoryButton: string;
    /** Shop Inventory carousel words; {n} is the unit count. */
    inventoryCarousel: { heading: string; countOne: string; countMany: string; viewAll: string }; expertsHeading: string; phone: string; phoneHref: string;
    banners: { title: string; text: string; icon: string; background: string; art?: string; button?: { label: string; href: string } }[];
    /** Featured Video heading in the gray band. */
    videoHeading: string;
  };
  /** Words of the v2 build & price configurator (models listed in layout.json productPage.buildV2). */
  buildV2: {
    heading: string; intro: string; lengthHelp: string; colorHelp: string; noColor: string;
    /** Options step: includedNote when some options come with the build, plus addNote when others can be added. */
    includedNote: string; addNote: string; optionsHeading: string;
    summaryEyebrow: string; pickColor: string; standardFeatures: string; optionsAdded: string; noneYet: string; addInStep: string;
    finePrint: string; formReady: string; barButton: string;
    /** Powder coat swatches [name, hex] for models built from catalog configurations (the live price files' palette). */
    palette: [string, string][];
  };
}

/**
 * One rule of an inventory collection: the unit's field must equal one of `in`
 * (case-insensitive; for `tag`, any of the unit's tags), or none of them when `not` is set.
 */
export interface CollectionCondition {
  field: "tag" | "category" | "location" | "model" | "clearance";
  in: string[];
  not?: boolean;
}

/** Sort keys, named as Shopify names them in `?sort_by=` so current links keep working. */
export type SortKey =
  | "manual" | "title-ascending" | "title-descending" | "price-ascending" | "price-descending"
  | "created-ascending" | "created-descending";

/**
 * An inventory listing page (/collections/{handle}). Only unsold units are listed.
 * Rules are copied from the live Shopify smart collection; `match` is how its conditions combine.
 */
export interface InventoryCollection {
  handle: string;
  title: string;
  match: "all" | "any";
  conditions: CollectionCondition[];
  defaultSort: SortKey;
  /** Short HTML under the grid (live: collection-desp section). */
  description?: string;
  seo?: { title?: string; description?: string };
  /**
   * Where a sold unit of this type redirects. The first collection in the list marked
   * `soldRedirect` that matches the unit wins; otherwise the unit's lot, then "shop-trailers".
   */
  soldRedirect?: boolean;
}

/** One filter in the sidebar. `param` is the live store's query parameter. */
export interface FacetConfig {
  id: string;
  label: string;
  param: string;
  field: "category" | "pullType" | "location" | "brand" | "model" | "axleCapacity" | "lengthFt" | "color" | "year" | "rampType" | "axles";
}

/** A model listing filter. `glance` reads the model's card spec with that label (e.g. "Length"). */
export interface ModelFacetConfig {
  id: string;
  label: string;
  param: string;
  field: "pullType" | "brand" | "model" | "category" | { glance: string };
}

/** Everything that differs between dealers running this codebase. */
export interface DealerConfig {
  id: string;
  name: string;
  /** Hostnames that resolve to this dealer (no port). */
  domains: string[];
  phone: string;
  logo: { src: string; alt: string; width: number; height: number; displayWidth: number };
  favicon?: string;
  announcement?: { text: string; href?: string; background: string; color: string };
  topMenu?: MenuLink[];
  lots: Lot[];
  menus: { main: MenuLink[]; footer: { heading: string; links: MenuLink[] }[] };
  footerBlurb: string;
  /** Dawn `settings_data.json` → `current`, copied from the dealer's live theme. */
  theme: DawnSettings;
  /**
   * Colors the live theme sets in its stylesheets rather than in theme settings
   * (badge fills, muted text). CSS custom properties, set on :root.
   */
  brandTokens: Record<string, string>;
  /** Widths, spacing, columns and text sizes (dealers/<id>/layout.json). */
  layout: LayoutSettings;
  /** Icon beside each card spec, by spec label (dealers/<id>/glance-icons.json). */
  glanceIcons: Record<string, string>;
  /** Which Dawn color scheme each part of the page uses. */
  schemes: {
    page: string;
    header: string;
    footer: string;
    card: string;
    announcement: string;
  };
  /** Inventory listing pages, in menu order. */
  collections: InventoryCollection[];
  /** Sidebar filters, in display order. A price filter is always added last. */
  facets: FacetConfig[];
  /**
   * Catalog brands this dealer sells (model `brand`, case ignored). Leave out to show the whole catalog; `[]` shows
   * no catalog models (the default starter).
   */
  catalogBrands?: string[];
  /**
   * Only these models (catalog handles) for the brands named here; brands not named show all their models.
   * Stryker: { "Trail Maxx": [hotshot, BP and GN car haulers] } (owner, 20 December 2026).
   */
  brandModels?: Record<string, string[]>;
  /** Logos shown under model hubs, for brands found on the hub's models. */
  brands: BrandLogo[];
  /** Blocks under model hubs (live `collection.bold-grid` template). */
  hubBlocks: {
    brandsHeading: string;
    brandsText: string;
    serviceBoxes: ServiceBox[];
    locationsHeading: string;
    locationsMap?: { src: string; width: number; height: number; alt: string };
  };
  home: HomeConfig;
  /** Shared blocks on /pages/{location} pages. */
  locationPage: LocationPageConfig;
  /** Filters on model listings (live: Pull Type, Brand, Model, Axle Capacity, Length). */
  modelFacets: ModelFacetConfig[];
  /** Units per listing page (live: 12). */
  unitsPerPage: number;
  /** Omit to hide monthly payments until the dealer gives real terms. */
  financing?: Financing;
  /**
   * The quote form, embedded as an iframe as on the live site. Submitting it creates the
   * customer portal in PRO. The host posts `stryker:resize` and `stryker:lead_submitted`.
   */
  /**
   * Quote form embedded from the dealer's form host. With `origin` empty there is no form host: the quote box shows
   * a button linking to `src` (tel:, mailto: or a contact page; anything after ? or & is dropped) labelled `title`.
   */
  leadForm: { src: string; origin: string; title: string; refParam: string };
  /** Dealer's own titles for catalog model listings, by handle (e.g. build-a-trailer → "Trail Maxx Trailers"). */
  modelCollectionTitles?: Record<string, string>;
  productPage: ProductPageConfig;
  /**
   * Model variants that moved to their own model page. A link to `from` with ?variant= naming one of `variants`
   * (Shopify variant id, SKU or Config #), or `param` naming one, redirects to `to`, so old links keep working.
   */
  movedVariants?: { from: string; variants: string[]; to: string; /** Query parameter to match (default "variant"). */ param?: string }[];
  /** Roll off package builder on inventory base trailers (live `inventory-rolloff` template). */
  rollOff?: RollOffConfig;
  /** Set while values are placeholders, so the site can say so in dev. */
  placeholder?: string;
}

/** Settings of the live `inventory-rolloff` template (main-product-line-specs, layout "inv_package"). */
export interface RollOffConfig {
  heading: string;
  subheading: string;
  /** Category of bin units (the live bin collection). */
  binCategory: string;
  maxBins: number;
  /** Trailer brand → bin brands that fit it. A brand with no rule takes bins of its own brand. */
  brandRules: Record<string, string[]>;
  /** Shown brand names, e.g. Stryker units are recorded as "Ascend" (unit cards, unit pages, package bins). */
  brandLabels?: Record<string, string>;
  /** Text for bins of these brands that list no upgrades. */
  defaultUpgrade?: { text: string; brands: string[] };
  /** 14′ bins ride a 16′ trailer of these brands on a 2′ extension, priced each. */
  extension?: { brands: string[]; title: string; sku: string; price: number; compareAtPrice?: number };
}
