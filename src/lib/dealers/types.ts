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
  /** Where lead forms post. PRO creates the customer portal from it. */
  leadRouting: { endpoint: string; source: string };
  /** Set while values are placeholders, so the site can say so in dev. */
  placeholder?: string;
}
