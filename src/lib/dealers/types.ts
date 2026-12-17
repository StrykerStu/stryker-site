import type { DawnSettings } from "@/lib/theme/dawn";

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
  name: string;
  text: string;
  business?: string;
}

/** Labels and blocks on the inventory product page (live: product_form_block / glance_block settings). */
export interface ProductPageConfig {
  labels: { msrp: string; savings: string; yourPrice: string; closeoutPrice: string; taxNote: string; upgrades: string };
  /** "Price. Qualify. Reserve. All online." block; omit to hide. */
  priceQualifyReserve?: { heading: string; steps: string[]; portalTitle: string; options: string[] };
  reviews: { heading: string; subheading: string; items: Review[] };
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
  /** Which Dawn color scheme each part of the page uses. */
  schemes: {
    page: string;
    header: string;
    footer: string;
    card: string;
    announcement: string;
  };
  /** Omit to hide monthly payments until the dealer gives real terms. */
  financing?: Financing;
  /**
   * The quote form, embedded as an iframe as on the live site. Submitting it creates the
   * customer portal in PRO. The host posts `stryker:resize` and `stryker:lead_submitted`.
   */
  leadForm: { src: string; origin: string; title: string; refParam: string };
  productPage: ProductPageConfig;
  /** Set while values are placeholders, so the site can say so in dev. */
  placeholder?: string;
}
