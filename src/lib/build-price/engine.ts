/**
 * Build & price rules, ported from the live theme's assets/build-price.js (Build & Price Line layout).
 * Pure functions over an immutable state, so the React configurator and tests share one source of truth.
 *
 * Option rules are read from the manufacturer price book's own wording (lengths, axle ratings,
 * "requires" notes), exactly as the live script does; see `prepare`.
 */
import type { BPOption, BPStandard, BPVariant, BuildPriceFile } from "./types";

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const usd2 = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

export const ALL_COLORS: [string, string][] = [
  ["Military Green", "#4b5320"], ["Desert Tan", "#c8ad7f"], ["Flame Orange", "#e2571e"], ["Midnight Black", "#15161a"],
  ["Spectra Yellow", "#f3c300"], ["Blue Horizon", "#1f5fae"], ["Lime Green", "#7cc242"], ["Ash Grey", "#8c9094"],
  ["True Red", "#c1121f"], ["Pearl White", "#f3f1ea"], ["Cloud Grey", "#b9bdc2"], ["Navy Blue", "#1f2a44"],
];
const ORDER = ["TONGUE", "CHASSIS", "DECK", "DUMP", "LIFT SYSTEM", "RUNNING GEAR", "ELECTRICAL AND LIGHTING", "FINISH", "ACCESSORIES"];
const GROUP_NAMES: [RegExp, string][] = [
  [/^AXLE UPGRADE/, "Axle upgrades, standard spring suspension"],
  [/SLIPPER SPRING/, "Heavy-duty slipper spring suspension"],
  [/^RIDEWELL/, "Ridewell air ride suspension"],
  [/^LIFT AXLE/, "Air ride suspension with 1 lift axle"],
  [/^WINCH ADD ON/, "Winch, installed in the storage box on the neck"],
];
/** Pick-one categories, matched in order (first match wins). */
const CATS: [string, (o: BPOption) => boolean][] = [
  ["Jacks", (o) => o.section === "TONGUE" && /jack/i.test(o.desc) && !/stabilizer|swivel/i.test(o.desc)],
  ["Neck toolbox", (o) => o.section === "TONGUE" && /toolbox/i.test(o.desc)],
  ["Coupler", (o) => /coupler/i.test(o.desc)],
  ["Side height", (o) => /high sides/i.test(o.desc)],
  ["Lift", (o) => /^(telescopic cylinder|hoist)\b/i.test(o.desc)],
  ["Hydraulic oil", (o) => /low temperature hydraulic oil/i.test(o.desc) && !/jack/i.test(o.desc)],
  ["Remote", (o) => /\bremote\b/i.test(o.desc)],
  ["Neck D-rings", (o) => /d-rings/i.test(o.desc) && /neck/i.test(o.desc)],
  ["Deck D-rings", (o) => /d-rings/i.test(o.desc)],
  ["Sliding ratchets", (o) => /sliding ratchets/i.test(o.desc)],
  ["Weld-on ratchets", (o) => /weld on .*ratchets/i.test(o.desc)],
  ["Undercarriage toolboxes", (o) => /undercarriage toolbox/i.test(o.desc) && !/painted/i.test(o.desc)],
  ["Winch", (o) => /winch\b/i.test(o.desc) && !/strap|plate|ready/i.test(o.desc)],
  ["Dovetail", (o) => /dove ?tail/i.test(o.desc)],
  ["Blackwood decking", (o) => /blackwood/i.test(o.desc)],
  ["Undercoat", (o) => /zinc primer/i.test(o.desc)],
  ["Tarp", (o) => /\btarp\b/i.test(o.desc)],
  ["Frame upgrade", (o) => /frame upgrade$/i.test(o.desc)],
  ["Ramps", (o) => /ramp/i.test(o.desc) && !/painted/i.test(o.desc) && ["DECK", "DUMP"].includes(o.section)],
  ["Spare tire", (o) => /SPARE/.test(o.group || "")],
  ["Tire upgrade", (o) => /TIRES? UPGRADE/.test(o.group || "")],
  ["Aluminum wheels", (o) => /ALUMINUM WHEELS/.test(o.group || "")],
  ["Solid tires", (o) => /^solid tires/i.test(o.desc)],
  ["Fork positioner", (o) => /fork positioner/i.test(o.desc)],
];
const COUNT_WORDS: Record<string, number> = { SINGLE: 1, TANDEM: 2, TRIDEM: 3 };
export const AXLE_SET = "Axles & suspension";
/** Standard features an upgrade replaces (pick-one category → standard-feature labels). */
const STD_LINK: Record<string, string[]> = {
  Jacks: ["JACKS"], "Neck toolbox": ["TOOLBOX"], Coupler: ["COUPLER"], [AXLE_SET]: ["AXLES", "SUSPENSION"], Remote: ["REMOTE"],
  "Tire upgrade": ["TIRES"], "Aluminum wheels": ["RIMS"], "Blackwood decking": ["FLOORING"], "Spare tire": ["SPARE TIRE"],
};

export const title = (s: string) =>
  s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b(\d+(?:\.\d)?)k\b/gi, "$1K")
    .replace(/\bgvwr\b/gi, "GVWR").replace(/\bgn\b/gi, "GN").replace(/\bbp\b/gi, "BP");
export const cleanDesc = (d: string) =>
  d.replace(/\*\*\(/g, "(").replace(/\)?\*\*/g, ")").replace(/\s*\(?\s*DOVETAIL OPTIONS? \)?\s*NOT AVAILABLE FOR \d+' DECK\)?/i, "")
    .replace(/\s+\/\s*\(/g, " (").replace(/\s+/g, " ").trim();
export const perFt = (o: BPOption) => /LINEAR FT/.test(o.unit || "");
export const quoted = (o: BPOption) => o.unit === "QUOTE";
/** Comes with the trailer at no charge, always on. */
export const incl = (o: BPOption) => o.unit === "INCLUDED";

interface LenRule { min?: number; max?: number; set?: number[]; excl?: number[] }
interface Needs { re: RegExp; msg: string }
export interface Opt extends BPOption {
  key: string;
  len: LenRule;
  axle: { ratings: number[]; count: number | null } | null;
  pkg: { count: number | null; rating: number | null } | null;
  one: string | null;
  needs: Needs[];
  noTelescopic: boolean;
  notWith?: Needs;
}

function lengthRule(text: string): LenRule {
  const r: LenRule = {};
  let m: RegExpMatchArray | null;
  if ((m = text.match(/(\d+)\s*ft\s*-\s*(\d+)\s*ft/i))) { r.min = +m[1]; r.max = +m[2]; }
  else if ((m = text.match(/(\d+)\s*ft\s*&\s*up/i))) r.min = +m[1];
  else if ((m = text.match(/^(\d+)\s*ft\b/i))) r.set = [+m[1]];
  if ((m = text.match(/(\d+)'\s*-\s*(\d+)'\s*(deck|only)/i))) { r.min = +m[1]; r.max = +m[2]; }
  if ((m = text.match(/telescopic cylinder (\d+)'\s*dump/i))) r.set = [+m[1]];
  if ((m = text.match(/\((\d+)'\s*&\s*(\d+)'\s*w\//i))) r.set = [+m[1], +m[2]];
  if ((m = text.match(/^(\d+)'\s*DUMP/i))) r.set = [+m[1]];
  if ((m = text.match(/\*(\d+)\s*FT\s*&/i))) r.set = [+m[1]];
  if (!r.set && (m = text.match(/((?:\d+'\s*,\s*)*\d+')\s*dump\b/i))) r.set = (m[1].match(/\d+/g) ?? []).map(Number);
  return r;
}
function axleSpec(label: string) {
  const clean = label.replace(/\([^)]*GVWR\)/gi, "").replace(/\([^)]*lbs[^)]*\)/gi, "");
  let ratings: number[];
  const m = clean.match(/(\d+(?:\.\d)?)K\s*-\s*(\d+(?:\.\d)?)K/i);
  if (m) ratings = [+m[1], +m[2]];
  else ratings = [...clean.matchAll(/\b(\d+(?:\.\d)?)K\b/gi)].map((x) => +x[1]);
  const w = clean.match(/\b(SINGLE|TANDEM|TRIDEM)\s+AXLE/i);
  return ratings.length ? { ratings, count: w ? COUNT_WORDS[w[1].toUpperCase()] : null } : null;
}
function packageAxle(o: BPOption) {
  let m: RegExpMatchArray | null;
  if ((m = o.desc.match(/^(\d)\s*-\s*(\d+(?:\.\d)?)k\b.*axle/i))) return { count: +m[1], rating: +m[2] };
  if ((m = o.desc.match(/^standard (\d+(?:\.\d)?)k dual axles/i))) return { count: 2, rating: +m[1] };
  return null;
}

export interface Prepared {
  D: BuildPriceFile;
  options: Opt[];
  byKey: Map<string, Opt>;
  variants: BPVariant[];
  sections: [string, string][];
  /** Sections open when the page loads. */
  initialOpen: string[];
}

/** The site's own variant list (price, SKU) overrides the price file's base price when the SKU matches. */
export function prepare(D: BuildPriceFile, shop: { sku?: string; length?: number; price: number }[] = []): Prepared {
  const noDovetailAt: number[] = [];
  D.options.forEach((o) => { const m = o.desc.match(/NOT AVAILABLE FOR (\d+)' DECK/i); if (m) noDovetailAt.push(+m[1]); });
  const options: Opt[] = D.options.map((o, i) => {
    const g = o.group || "";
    const pkg = packageAxle(o) || (/(AXLE|SUSPENSION) UPGRADE/.test(g) && /axle/i.test(o.desc) ? { count: null, rating: null } : null);
    const len = { ...lengthRule(g), ...lengthRule(o.desc) };
    if (/dove ?tail/i.test(o.desc) && noDovetailAt.length) len.excl = noDovetailAt.slice();
    const one = pkg ? AXLE_SET : o.oneOf || (CATS.find(([, t]) => t(o)) || [null])[0];
    const needs: Needs[] = [];
    if (one === "Neck D-rings") needs.push({ re: /deck on the neck/i, msg: "Add Deck on the Neck first" });
    if (one === "Sliding ratchets") needs.push({ re: /slide track/i, msg: "Add a ratchet slide track first" });
    if (/toolboxes painted black/i.test(o.desc)) needs.push({ re: /undercarriage toolbox/i, msg: "Add an undercarriage toolbox first" });
    if (/racks painted black/i.test(o.desc)) needs.push({ re: /dunnage rack/i, msg: "Add a dunnage rack first" });
    if (/compatible with wood extension/i.test(o.desc)) needs.push({ re: /wood extension/i, msg: "Add the wood extension option first" });
    if (/TELESCOPIC CYLINDER ONLY/i.test(g)) needs.push({ re: /^telescopic cylinder/i, msg: "Add the telescopic cylinder first" });
    if (/^air conditioning/i.test(o.desc) && D.options.some((x) => /^cab\b/i.test(x.desc))) needs.push({ re: /^cab\b/i, msg: "Add the cab first" });
    return {
      ...o, key: `${o.id}~${i}`, len, pkg, one, needs,
      axle: pkg ? null : axleSpec(g),
      noTelescopic: /HOIST Lift ONLY/i.test(o.desc),
      notWith: /N\/A w\/cab/i.test(o.desc) ? { re: /^cab\b/i, msg: "Not available with the cab" } : undefined,
    };
  });
  const variants = D.variants
    .map((v) => {
      const s = shop.find((x) => x.sku && x.sku === v.sku) || (!v.sku ? shop.find((x) => x.length === v.length) : undefined);
      return s ? { ...v, price: s.price } : { ...v };
    })
    .filter((v) => v.price > 0 || D.quoteBase)
    .sort((a, b) => a.length - b.length || a.price - b.price);

  const hasWinch = options.some((o) => o.one === "Winch");
  const hasLift = options.some((o) => o.section === "LIFT SYSTEM" && o.one === "Lift");
  const names: Record<string, string> = {
    TONGUE: D.pull === "GN" ? "Gooseneck, jacks & toolbox" : "Tongue, jacks & toolbox", CHASSIS: "Frame & undercarriage",
    DECK: "Deck, tie-downs & ramps", DUMP: "Dump body",
    "LIFT SYSTEM": [hasLift ? "Lift" : "", "remotes", hasWinch ? "winch" : ""].filter(Boolean).join(", ").replace(/^r/, "R").replace(/, (\w+)$/, " & $1"),
    "RUNNING GEAR": "Axles, suspension & tires", "ELECTRICAL AND LIGHTING": "Electrical & lighting", FINISH: "Paint & finish", ACCESSORIES: "Accessories",
  };
  const present = [...new Set(options.map((o) => o.section))];
  const sections = ORDER.filter((k) => present.includes(k)).concat(present.filter((k) => !ORDER.includes(k)))
    .map((k): [string, string] => [k, names[k] || title(k)]);

  const P: Prepared = { D, options, byKey: new Map(options.map((o) => [o.key, o])), variants, sections, initialOpen: [] };
  if (options.length && options.every(incl)) P.initialOpen = [...present];
  else if (sections.length && variants.length) {
    const v0 = variants[0];
    const pickable = options.filter((o) => !incl(o) && (o.col === -1 || o.col === undefined || o.col === v0.col)).length;
    P.initialOpen = pickable <= 20 || sections.length <= 3 ? sections.map(([k]) => k) : [sections[0][0]];
  }
  return P;
}

// ---------- state ----------
export interface BuildState {
  sku: string;
  color: string | null;
  /** Option key → quantity. */
  sel: Record<string, number>;
}

export const variantOf = (P: Prepared, s: BuildState) => P.variants.find((v) => v.sku === s.sku) ?? P.variants[0];
const has = (s: BuildState, key: string) => key in s.sel;
export const picked = (P: Prepared, s: BuildState) => P.options.filter((o) => has(s, o.key));
const findPicked = (P: Prepared, s: BuildState, re: RegExp, self: Opt) =>
  picked(P, s).filter((p) => p !== self && re.test(p.desc) && !/painted/i.test(p.desc));

const stdRow = (P: Prepared, sec: string, label: string) => (P.D.standard || []).find((x) => x[0] === sec && x[1] === label)?.[2] ?? "";

function currentAxle(P: Prepared, s: BuildState) {
  const pk = picked(P, s).find((o) => o.pkg && o.pkg.rating);
  if (pk?.pkg) return pk.pkg;
  const v = variantOf(P, s);
  if (v.axleRating) return { count: v.axleCount ?? null, rating: v.axleRating };
  const m = stdRow(P, "RUNNING GEAR", "AXLES").match(/^(\d)\s*-\s*(\d+(?:\.\d)?)k/i);
  return m ? { count: +m[1], rating: +m[2] } : null;
}

/** Why an option can't be picked right now ("" = it can). */
export function blocked(P: Prepared, s: BuildState, o: Opt): string {
  const L = variantOf(P, s).length, r = o.len;
  if (r.min && L < r.min) return `Available on ${r.min}′ and longer${r.max ? ` (up to ${r.max}′)` : ""}`;
  if (r.max && L > r.max) return `Available up to ${r.max}′`;
  if (r.set && !r.set.includes(L)) return `Available on ${r.set.map((n) => n + "′").join(" and ")} only`;
  if (r.excl && r.excl.includes(L)) return `Not available on ${L}′`;
  if (o.axle) {
    const a = currentAxle(P, s);
    if (a && a.rating && !o.axle.ratings.includes(a.rating)) return `For ${o.axle.ratings.map((x) => x + "K").join("–")} axles`;
    if (a && a.count && o.axle.count && a.count !== o.axle.count) {
      const word = Object.keys(COUNT_WORDS).find((k) => COUNT_WORDS[k] === o.axle!.count)!.toLowerCase();
      return `For ${word} axle setups`;
    }
  }
  for (const n of o.needs) if (!findPicked(P, s, n.re, o).length) return n.msg;
  if (o.noTelescopic && findPicked(P, s, /^telescopic cylinder/i, o).length) return "Not available with the telescopic cylinder";
  if (o.notWith && findPicked(P, s, o.notWith.re, o).length) return o.notWith.msg;
  return "";
}

/** Hide options that can never apply to this variant; keep ones another pick could unlock. */
export function visible(P: Prepared, s: BuildState, o: Opt): boolean {
  const v = variantOf(P, s);
  return (o.col === -1 || o.col === v.col) && (!o.skus || o.skus.includes(v.sku)) &&
    !(o.len.set && !o.len.set.includes(v.length) &&
      /telescopic cylinder \d+'|tarp kit [\d', ]+dump|zinc primer|^\d+' dump|^\d+ ft roll off (box|bed)/i.test(o.desc + " " + (o.group || "")));
}

export function qtyOf(P: Prepared, s: BuildState, o: Opt): number {
  if (perFt(o)) return variantOf(P, s).length;
  if (/toolboxes painted black/i.test(o.desc)) {
    const tb = findPicked(P, s, /undercarriage toolbox/i, o)[0];
    const m = tb?.desc.match(/(\d+)\s*-\s*side mount/i);
    return m ? +m[1] : tb ? 1 : 0;
  }
  if (/racks painted black/i.test(o.desc)) return findPicked(P, s, /dunnage rack/i, o).length;
  if (o.unit === "EACH") return s.sel[o.key] || 1;
  return 1;
}
export const lineTotal = (P: Prepared, s: BuildState, o: Opt) => (quoted(o) ? 0 : Math.round(o.price * qtyOf(P, s, o)));

/** Drop picks that no longer fit, then switch on everything included. */
export function settle(P: Prepared, s: BuildState): BuildState {
  let sel = { ...s.sel };
  for (let i = 0; i < 4; i++) {
    let changed = false;
    for (const k of Object.keys(sel)) {
      const o = P.byKey.get(k);
      const cur = { ...s, sel };
      if (!o || !visible(P, cur, o) || blocked(P, cur, o)) { const { [k]: _drop, ...rest } = sel; void _drop; sel = rest; changed = true; }
    }
    if (!changed) break;
  }
  for (const o of P.options) if (incl(o) && visible(P, { ...s, sel }, o)) sel[o.key] = 1;
  return { ...s, sel };
}

export function toggle(P: Prepared, s: BuildState, key: string): BuildState {
  const o = P.byKey.get(key);
  if (!o || blocked(P, s, o) || incl(o)) return s;
  let sel = { ...s.sel };
  if (key in sel) delete sel[key];
  else {
    if (o.one) sel = Object.fromEntries(Object.entries(sel).filter(([k]) => P.byKey.get(k)?.one !== o.one));
    sel[key] = 1;
  }
  return settle(P, { ...s, sel });
}
/** "Keep what's included" for a pick-one set. */
export function clearSet(P: Prepared, s: BuildState, set: string): BuildState {
  const sel = Object.fromEntries(Object.entries(s.sel).filter(([k]) => P.byKey.get(k)?.one !== set));
  return settle(P, { ...s, sel });
}
export const removeOption = (P: Prepared, s: BuildState, key: string): BuildState => {
  const { [key]: _drop, ...sel } = s.sel; void _drop;
  return settle(P, { ...s, sel });
};
export const clearAll = (P: Prepared, s: BuildState): BuildState => settle(P, { ...s, sel: {} });
export const setQty = (P: Prepared, s: BuildState, key: string, qty: number): BuildState =>
  key in s.sel ? { ...s, sel: { ...s.sel, [key]: Math.min(24, Math.max(1, Math.round(qty || 1))) } } : s;

export function pickVariant(P: Prepared, s: BuildState, sku: string): BuildState {
  return settle(P, { ...s, sku });
}
export function pickLength(P: Prepared, s: BuildState, L: number): BuildState {
  const same = P.variants.filter((v) => v.length === L);
  if (!same.length) return s;
  const cur = variantOf(P, s);
  const key = (l?: string) => (l || "").split(" · ")[0];
  const v = same.find((x) => x.axleLabel === cur.axleLabel && x.platform === cur.platform) || same.find((x) => x.axleLabel === cur.axleLabel) || same.find((x) => key(x.axleLabel) === key(cur.axleLabel)) || same[0];
  return pickVariant(P, s, v.sku);
}

/** `defaultColor` (layout.json productPage.buildDefaultColor) is picked at start when the model offers it. */
export function initialState(P: Prepared, preferredSku?: string, defaultColor?: string): BuildState {
  const v = P.variants.find((x) => x.sku === preferredSku) || (P.D.defaultSku && P.variants.find((x) => x.sku === P.D.defaultSku)) || P.variants[0];
  const pal = palette(P);
  const want = defaultColor?.toLowerCase();
  const color = P.D.noColor ? null : pal.length === 1 ? pal[0][0] : (want && pal.find(([n]) => n.toLowerCase() === want)?.[0]) || null;
  return settle(P, { sku: v.sku, color, sel: {} });
}

// ---------- color ----------
export const palette = (P: Prepared): [string, string, (boolean | number)?][] =>
  P.D.palette ? P.D.palette : P.D.colors ? ALL_COLORS.filter(([n]) => P.D.colors!.includes(n)) : ALL_COLORS;
export function colorCharge(P: Prepared, s: BuildState): number {
  const c = P.D.palette && P.D.premiumMsrp && P.D.palette.find(([n]) => n === s.color);
  return c && c[2] ? P.D.premiumMsrp! : 0;
}

// ---------- totals and text ----------
export function totals(P: Prepared, s: BuildState) {
  const p = picked(P, s);
  const color = colorCharge(P, s);
  const opt = p.reduce((a, o) => a + lineTotal(P, s, o), 0) + color;
  const base = variantOf(P, s).price;
  return { picks: p, opt, color, base, total: base + opt };
}
export function modelLabel(P: Prepared, s: BuildState): string {
  const v = variantOf(P, s);
  const multi = P.variants.filter((x) => x.length === v.length).length > 1;
  return `${v.length}′${multi && v.platform ? ` ${v.platform}` : ""}${multi && v.axleLabel ? ` ${v.axleLabel}` : ""}`;
}
export function optText(P: Prepared, s: BuildState): string {
  const t = totals(P, s);
  return t.picks.map((o) => {
    const q = qtyOf(P, s, o);
    const price = quoted(o) ? "(price on quote)" : incl(o) ? "(included)" : usd(lineTotal(P, s, o));
    return `${o.id ? o.id + " " : ""}${cleanDesc(o.desc).slice(0, 60)}${q > 1 && !perFt(o) ? ` x${q}` : ""} ${price}`;
  }).concat(t.color ? [`Premium color ${usd(t.color)}`] : []).join("; ");
}
/** The text sent to the quote form as `build_details`, in the live format. */
export function buildText(P: Prepared, s: BuildState, product: string): string {
  const t = totals(P, s), v = variantOf(P, s);
  const color = P.D.noColor ? "" : ` | Color: ${s.color || "not picked"}`;
  const price = v.price ? `${P.D.priceWord || "List price"} as built: ${usd(t.total)}` : "Price: on quote";
  return `${product} | ${modelLabel(P, s)} (${v.sku}) ${v.price ? usd(v.price) : "price on quote"}${color} | Options: ${optText(P, s) || "none"} | ${price}`;
}

// ---------- standard features ----------
export function standardFor(P: Prepared, s: BuildState): BPStandard[] {
  const sku = variantOf(P, s).sku;
  return (P.D.standard || []).filter((x) => !x[3] || x[3].includes(sku));
}
/** Standard rows an upgrade replaces: "SECTION|LABEL" → the picked upgrade. */
export function stdUpgrades(P: Prepared, s: BuildState): Map<string, Opt> {
  const m = new Map<string, Opt>();
  picked(P, s).filter((o) => !incl(o) && o.one && STD_LINK[o.one]).forEach((o) =>
    (P.D.standard || []).forEach((x) => { if (STD_LINK[o.one!].includes(x[1])) m.set(`${x[0]}|${x[1]}`, o); }));
  return m;
}
function stdFor(P: Prepared, o: Opt): BPStandard[] | null {
  const labels = o.one ? STD_LINK[o.one] : undefined;
  if (!labels) return null;
  const st = (P.D.standard || []).filter((x) => labels.includes(x[1]));
  return st.length ? st : null;
}
const stdText = (st: BPStandard[]) => st.map((x) => (x[1] === "SUSPENSION" ? `${x[2].toLowerCase()} suspension` : x[2])).join(" · ");

// ---------- step 1: lengths and axles ----------
export function lengthChoices(P: Prepared, s: BuildState) {
  const v = variantOf(P, s);
  const lens = [...new Set(P.variants.map((x) => x.length))].sort((a, b) => a - b);
  const multi = P.variants.some((x) => P.variants.filter((y) => y.length === x.length).length > 1);
  const showLengths = !(P.D.compact && lens.length === 1 && P.variants.length > 1);
  const lengths = lens.map((L) => {
    const at = P.variants.filter((x) => x.length === L);
    return {
      length: L,
      from: Math.min(...at.map((x) => x.price)),
      fromWord: multi && at.length > 1,
      axleLabel: at.length === 1 && at[0].axleLabel ? (at[0].axleLabel === at[0].gvwr ? `${at[0].axleLabel} GVWR` : at[0].axleLabel) : undefined,
      active: v.length === L,
    };
  });
  const sameLength = P.variants.filter((x) => x.length === v.length);
  // Variants that also differ by platform (a dump's side height) get two rows: the axle setup, then the platform.
  // Each card keeps the other row's current pick where that build exists.
  if (sameLength.some((x) => x.platform)) {
    // When this pick only comes with a different choice in the other row, the card says so ("with (2) 7K").
    const card = (k: string, match: (x: BPVariant) => boolean, other: (x: BPVariant) => boolean, label: string, on: boolean, otherLabel: (x: BPVariant) => string | undefined) => {
      const kept = sameLength.find((y) => match(y) && other(y));
      const x = kept ?? sameLength.find(match)!;
      return { sku: x.sku, label, note: kept ? undefined : otherLabel(x) && `with ${otherLabel(x)}`, price: x.price, active: on, key: k };
    };
    const axleKeys = [...new Set(sameLength.map((x) => x.axleLabel || "Standard"))];
    const platKeys = [...new Set(sameLength.map((x) => x.platform || ""))].filter(Boolean)
      .sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
    const axles = {
      label: `${P.D.variantLabel || "Axle Setup"} for ${v.length}′`,
      items: axleKeys.map((k) => card(k, (x) => (x.axleLabel || "Standard") === k, (x) => x.platform === v.platform, k, (v.axleLabel || "Standard") === k, (x) => x.platform)),
    };
    const platforms = platKeys.length > 0 ? {
      label: `${P.D.platformLabel || "Platform"} for ${v.length}′`,
      items: platKeys.map((k) => card(k, (x) => x.platform === k, (x) => x.axleLabel === v.axleLabel, k, v.platform === k, (x) => x.axleLabel)),
    } : null;
    return { showLengths, lengths, axles, platforms };
  }
  const axles = multi && sameLength.length > 1
    ? { label: `${P.D.variantLabel || "Axle & GVWR"} for ${v.length}′`, items: sameLength.map((x) => ({ sku: x.sku, label: x.axleLabel || x.gvwr || "Standard", note: x.axleNote, price: x.price, active: x === v, key: x.sku })) }
    : null;
  return { showLengths, lengths, axles, platforms: null };
}

/** Axle & suspension packages offered under step 1 (a short list), as on the live Build & Price Line page. */
export function axleStep(P: Prepared, s: BuildState): boolean {
  const n = P.options.filter((o) => o.one === AXLE_SET && visible(P, s, o)).length;
  return n > 0 && n <= 6;
}

function groupLabel(g: string) {
  const m = GROUP_NAMES.find(([re]) => re.test(g));
  return m ? m[1] : title(g.replace(/:\s*$/, "").replace(/\s*OPTIONS?:?\s*$/i, "").trim());
}
export function shortGroup(g: string): [string, string] {
  const full = groupLabel(g);
  if (full.length <= 42) return [full, ""];
  const parts = full.split(/:\s+|\s+\/\s+/);
  return [parts[0], parts.slice(1).join(" / ")];
}
/** Price-sheet notes in capitals at the end of a name become helper text. */
function splitCaps(name: string): [string, string] | null {
  const m = name.match(/^(.*?[a-z)\]"'][^A-Z]*?)\s+((?:\d+\s*-?\s*)?[A-Z][A-Z0-9 *'"/(),.&+-]{9,})$/);
  if (!m || !/[a-z]/.test(m[1]) || /[a-z]/.test(m[2]) || m[2].replace(/[^A-Z]/g, "").length < 6) return null;
  const note = m[2].replace(/\*/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  return [m[1].trim(), note.charAt(0).toUpperCase() + note.slice(1)];
}
const secLabel = (l: string) => { const s = l.replace(/\s+options?$/i, "").trim(); return /^other$/i.test(s) ? "More options" : s || l; };
const hintOf = (g?: string) => { if (!g) return ""; const [h, d] = shortGroup(g); return (d ? `${h}: ${d}` : h).replace(/\*/g, "").replace(/\s+/g, " ").trim(); };

// ---------- one option row ----------
export interface OptionView {
  key: string;
  name: string;
  notes: string[];
  why: string;
  on: boolean;
  disabled: boolean;
  included: boolean;
  /** radio for a pick-one set, else checkbox. */
  control: "radio" | "checkbox";
  radioName?: string;
  price: string;
  sub: string;
  qty?: number;
  child?: boolean;
  children: OptionView[];
}

export function optionView(P: Prepared, s: BuildState, o: Opt, hint = "", asAdd = false): OptionView {
  const on = has(s, o.key), why = blocked(P, s, o), std = o.unit === "STANDARD" || incl(o), v = variantOf(P, s);
  let price = incl(o) ? "Included" : std ? "Standard" : quoted(o) ? o.quoteLabel || "Quote" : usd(o.price);
  let sub = incl(o) ? (o.value ? `${usd(o.value)} value` : "") : quoted(o) ? (o.quoteLabel ? "" : "priced on your quote") : "";
  if (perFt(o)) { price = usd(Math.round(o.price * v.length)); sub = `${usd2(o.price)}/ft × ${v.length}′`; }
  else if (/painted black/i.test(o.desc) && /toolboxes|racks/i.test(o.desc)) {
    price = on ? usd(lineTotal(P, s, o)) : usd(o.price);
    sub = (/toolbox/i.test(o.desc) ? "per toolbox" : "per rack") + (on ? ` × ${qtyOf(P, s, o)}` : "");
  } else if (o.unit === "EACH") { price = on ? usd(lineTotal(P, s, o)) : usd(o.price); sub = "each"; }
  else if (o.unit === "PER PAIR") sub = "per pair";
  else if (o.unit && !std && !quoted(o)) sub = o.unit.toLowerCase();
  if (!std && !quoted(o)) price = "+" + price;

  if (asAdd && !hint) { const st = stdFor(P, o); if (st) hint = `Replaces the included ${stdText(st)}`; }
  const full = cleanDesc(o.desc), cap = splitCaps(full);
  return {
    key: o.key,
    name: cap ? cap[0] : full,
    notes: [cap ? cap[1] : "", hint].filter(Boolean),
    why,
    on,
    disabled: !!why || std,
    included: incl(o),
    control: o.one && !asAdd && !incl(o) ? "radio" : "checkbox",
    radioName: o.one && !asAdd && !incl(o) ? `bp-${P.D.code}-${o.one}` : undefined,
    price,
    sub,
    qty: on && o.unit === "EACH" ? qtyOf(P, s, o) : undefined,
    children: [],
  };
}

// ---------- step 3: option sections ----------
export type SectionBlock =
  | { type: "head"; title: string; tag: string; detail?: string }
  | { type: "family"; title: string; detail?: string }
  | { type: "cards"; items: OptionView[] };

export interface SectionView { key: string; label: string; meta: string; metaOn: boolean; blocks: SectionBlock[] }

export function optionSections(P: Prepared, s: BuildState): SectionView[] {
  const by = new Map<string, Opt[]>();
  const inStep1 = axleStep(P, s);
  P.options.filter((o) => visible(P, s, o)).filter((o) => !(o.one === AXLE_SET && inStep1))
    .forEach((o) => { if (!by.has(o.section)) by.set(o.section, []); by.get(o.section)!.push(o); });
  const needsWhy = (o: Opt) => !!blocked(P, s, o);

  return P.sections.flatMap(([k, label]): SectionView[] => {
    const items = by.get(k) || [];
    if (!items.length) return [];
    const on = items.filter((o) => has(s, o.key) && !incl(o));
    const inc = items.filter(incl).length;
    const sub = on.reduce((a, o) => a + lineTotal(P, s, o), 0);
    // Options that need another option first sit under it.
    const kids = new Map<string, Opt[]>(), isKid = new Set<string>();
    items.forEach((o) => {
      if (!o.needs.length) return;
      const re = o.needs[0].re;
      const p = items.find((x) => x !== o && !x.needs.length && re.test(x.desc) && !/painted/i.test(x.desc));
      if (p) { if (!kids.has(p.key)) kids.set(p.key, []); kids.get(p.key)!.push(o); isKid.add(o.key); }
    });
    const list = items.filter((o) => !isKid.has(o.key) && (has(s, o.key) || !needsWhy(o)));
    if (!list.length) return [];
    const cnt: Record<string, number> = {};
    list.forEach((o) => { if (o.one && !incl(o)) cnt[o.one] = (cnt[o.one] || 0) + 1; });
    const isSet = (o: Opt) => !!o.one && !incl(o) && cnt[o.one] > 1;
    const segs: { g: string; items: Opt[] }[] = [];
    list.forEach((o) => { const g = o.group || ""; let sg = segs[segs.length - 1]; if (!sg || sg.g !== g) { sg = { g, items: [] }; segs.push(sg); } sg.items.push(o); });
    const family = (n: string) => {
      const ss = segs.filter((sg) => sg.items.some((o) => isSet(o) && o.one === n));
      return ss.length > 0 && ss.every((sg) => sg.g && sg.items.every((o) => isSet(o) && o.one === n));
    };
    const card = (o: Opt, hint: string, asAdd = false): OptionView => {
      const v = optionView(P, s, o, hint, asAdd);
      v.children = (kids.get(o.key) || []).filter((c) => has(s, c.key) || !needsWhy(c)).map((c) => ({ ...optionView(P, s, c), child: true }));
      return v;
    };
    const clean = (t: string) => t.replace(/\*/g, "").replace(/\s+/g, " ").trim();
    const sets = [...new Set(list.filter(isSet).map((o) => o.one!))];
    const adds = list.filter((o) => !incl(o) && !isSet(o));
    const incs = list.filter(incl);
    const blocks: SectionBlock[] = [];
    if (P.D.flatOptions) blocks.push({ type: "cards", items: list.map((o) => card(o, incl(o) ? "" : hintOf(o.group), true)) });
    else if (incs.length) {
      if (sets.length || adds.length) blocks.push({ type: "head", title: "Included", tag: "No charge" });
      blocks.push({ type: "cards", items: incs.map((o) => card(o, "")) });
    }
    if (!P.D.flatOptions) for (const n of sets) {
      const first = list.find((o) => isSet(o) && o.one === n);
      const st = first ? stdFor(P, first) : null;
      const fs = family(n) ? segs.filter((sg) => sg.items.some((o) => isSet(o) && o.one === n)) : null;
      const incText = st ? `Included: ${stdText(st)}` : "";
      if (fs && fs.length > 1) {
        blocks.push({ type: "head", title: n, tag: "Optional · pick one", detail: [incText, "Keep what's included, or pick one upgrade package from the groups below."].filter(Boolean).join(" · ") });
        fs.forEach((sg) => { const [h, d] = shortGroup(sg.g); blocks.push({ type: "family", title: clean(h), detail: d ? clean(d) : undefined }, { type: "cards", items: sg.items.map((o) => card(o, "")) }); });
      } else if (fs) {
        blocks.push({ type: "head", title: n, tag: "Optional · pick one", detail: [incText, hintOf(fs[0].g)].filter(Boolean).join(" · ") }, { type: "cards", items: fs[0].items.map((o) => card(o, "")) });
      } else {
        const m = list.filter((o) => isSet(o) && o.one === n);
        const common = m.every((o) => (o.group || "") === (m[0].group || ""));
        blocks.push(
          { type: "head", title: n, tag: "Optional · pick one", detail: [incText, P.D.setHelp?.[n] || (common ? hintOf(m[0].group) : "")].filter(Boolean).join(" · ") },
          { type: "cards", items: m.map((o) => card(o, common ? "" : hintOf(o.group))) },
        );
      }
    }
    if (!P.D.flatOptions && adds.length) {
      if (blocks.length) blocks.push({ type: "head", title: "Add-ons", tag: "Pick any" });
      blocks.push({ type: "cards", items: adds.map((o) => card(o, hintOf(o.group), true)) });
    }
    const meta = on.length
      ? `${on.length} added${sub ? ` · +${usd(sub)}` : ""}${on.some(quoted) ? " · on quote" : ""}`
      : [inc ? `${inc} included` : "", items.length > inc ? `${items.length - inc} option${items.length - inc === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
    return [{ key: k, label: secLabel(label), meta, metaOn: on.length > 0, blocks }];
  });
}

/** Step 1's axle & suspension block: the included running gear, then the upgrade packages. */
export function axleBlock(P: Prepared, s: BuildState) {
  const pk = P.options.filter((o) => o.one === AXLE_SET && visible(P, s, o));
  const any = pk.some((o) => has(s, o.key));
  const axles = stdRow(P, "RUNNING GEAR", "AXLES"), susp = stdRow(P, "RUNNING GEAR", "SUSPENSION"), gvwr = stdRow(P, "WEIGHT RATINGS", "GVWR") || stdRow(P, "WEIGHT RATING", "GVWR");
  const groups: { title: string; detail?: string; items: OptionView[] }[] = [];
  let last: string | null = null;
  for (const o of pk) {
    if ((o.group || "") !== last || !groups.length) { last = o.group || ""; const [t, d] = shortGroup(last); groups.push({ title: t, detail: d || undefined, items: [] }); }
    groups[groups.length - 1].items.push(optionView(P, s, o));
  }
  return {
    heading: `Axles & suspension for ${variantOf(P, s).length}′`,
    included: { name: axles ? title(axles) : "Standard axles", detail: axles ? ["Included", susp && `${susp.toLowerCase()} suspension`, gvwr && `${gvwr} GVWR`].filter(Boolean).join(" · ") : "Included in the base price", on: !any },
    count: pk.length,
    any,
    groups,
  };
}

/** "Your build" summary: options added, and standard features with upgrades marked. */
export function summary(P: Prepared, s: BuildState) {
  const t = totals(P, s);
  const inc = t.picks.filter(incl), add = t.picks.filter((o) => !incl(o));
  const std0 = standardFor(P, s);
  const stdNames = new Set(std0.map((x) => title(x[1])));
  const std: BPStandard[] = std0.concat(inc.filter((o) => !stdNames.has(title(cleanDesc(o.desc)))).map((o): BPStandard => ["INCLUDED", cleanDesc(o.desc), o.value ? `Included · ${usd(o.value)} value` : "Included at no charge"]));
  const up = stdUpgrades(P, s);
  const SEC: Record<string, string> = {
    "WEIGHT RATING": "Weight rating", "WEIGHT RATINGS": "Weight rating", TONGUE: P.D.pull === "BP" ? "Tongue" : "Gooseneck & tongue", CHASSIS: "Frame",
    DECK: "Deck", "LIFT SYSTEM": "Lift system", "RUNNING GEAR": "Axles & tires", "ELECTRICAL AND LIGHTING": "Electrical & lighting",
    FINISH: "Finish", DUMP: "Dump body", ACCESSORIES: "Accessories", INCLUDED: "Included at no charge",
  };
  const row = (x: BPStandard) => {
    const o = up.get(`${x[0]}|${x[1]}`);
    return { label: title(x[1]), value: x[2], upgradedTo: o ? cleanDesc(o.desc) : undefined };
  };
  const ups = std.filter((x) => up.has(`${x[0]}|${x[1]}`)).map(row);
  const groups = [...new Set(std.map((x) => x[0]))]
    .map((k) => ({ title: SEC[k] || title(k), rows: std.filter((x) => x[0] === k && !up.has(`${x[0]}|${x[1]}`)).map(row) }))
    .filter((g) => g.rows.length);
  return {
    ...t,
    added: add.map((o) => ({ key: o.key, name: cleanDesc(o.desc) + (qtyOf(P, s, o) > 1 && !perFt(o) ? ` × ${qtyOf(P, s, o)}` : ""), price: quoted(o) ? "Quote" : "+" + usd(lineTotal(P, s, o)) })),
    canAdd: P.options.some((o) => !incl(o)) || !!(P.D.palette && P.D.premiumMsrp),
    standardCount: std.length,
    upgradedCount: up.size,
    upgraded: ups,
    standardGroups: groups,
  };
}
