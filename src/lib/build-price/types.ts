/**
 * A model's build-and-price file: retail list prices only, as the live theme serves them
 * (assets/build-price-<sku prefix>.json). Exporters copy only these fields.
 */
export interface BPVariant {
  sku: string;
  length: number;
  gvwr?: string;
  axleLabel?: string;
  axleNote?: string;
  /** A second choice beside the axles, e.g. a dump's side height ("2' Sides"); its row is `platformLabel`. */
  platform?: string;
  /** Capacity band; options with the same `col` (or -1) apply. */
  col: number;
  name?: string;
  axleCount?: number;
  axleRating?: number;
  price: number;
  model?: string;
  label?: string;
}

export interface BPOption {
  id: string;
  desc: string;
  section: string;
  group?: string;
  /** null, "PER LINEAR FT", "EACH", "PER PAIR", "PER TOOLBOX", "PER RACK", "INCLUDED", "STANDARD", "QUOTE". */
  unit?: string | null;
  col: number;
  price: number;
  skus?: string[];
  oneOf?: string;
  quoteLabel?: string;
  /** What an INCLUDED option is worth (shown as "$300 value"); never added to the price. */
  value?: number;
}

/** [section, label, value, skus?] */
export type BPStandard = [string, string, string, string[]?];

export interface BuildPriceFile {
  model: string;
  code: string;
  pull: string;
  name: string;
  title?: string;
  category?: string;
  brand?: string;
  priceBook?: string;
  variants: BPVariant[];
  options: BPOption[];
  standard?: BPStandard[];
  /** Named swatches; when set, replaces the default powder coat palette. [name, hex, premium?] */
  palette?: [string, string, (boolean | number)?][];
  premiumMsrp?: number;
  /** Limits the default palette to these names. */
  colors?: string[] | null;
  colorNote?: string;
  noColor?: boolean;
  variantLabel?: string;
  /** Heading of the row that picks `platform` when it is chosen apart from the axles ("Side Wall Height"). */
  platformLabel?: string;
  /** Replaces "List price" where the page shows a selling price. */
  priceWord?: string;
  compact?: boolean;
  step1Heading?: string;
  step1Help?: string;
  defaultSku?: string;
  setHelp?: Record<string, string>;
  quoteBase?: boolean;
  noun?: string;
  /** Options in one list per section, in file order (no Included / Add-ons split), so models compare side by side. */
  flatOptions?: boolean;
}

/** Whitelist for exporters. */
export const BUILD_PRICE_FIELDS = [
  "model", "code", "pull", "name", "title", "category", "brand", "priceBook", "variants", "options", "standard",
  "palette", "premiumMsrp", "colors", "colorNote", "noColor", "variantLabel", "platformLabel", "priceWord", "compact",
  "step1Heading", "step1Help", "defaultSku", "setHelp", "quoteBase", "noun", "flatOptions",
] as const satisfies readonly (keyof BuildPriceFile)[];
