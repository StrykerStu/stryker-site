import type { BPOption, BPStandard, BPVariant, BuildPriceFile } from "@/lib/build-price/types";
import type { Model, ModelVariant } from "@/lib/data/types";

/** The configurator section an option sits in, by its name (as the live price files group them). */
function sectionOf(name: string): string {
  if (/tire|axle|wheel|suspension|brake|hub/i.test(name)) return "RUNNING GEAR";
  if (/ratchet|rail|ramp|deck|d-ring|stake|winch|strap|chain|tie/i.test(name)) return "DECK";
  if (/light|wiring|battery|electric|solar/i.test(name)) return "ELECTRICAL AND LIGHTING";
  if (/neck|tongue|jack|coupler|toolbox|hitch/i.test(name)) return "TONGUE";
  if (/frame|beam|crossmember|torque/i.test(name)) return "CHASSIS";
  if (/paint|coat|color|finish/i.test(name)) return "FINISH";
  return "ACCESSORIES";
}

const lbs = (n: number) => `${n.toLocaleString("en-US")} lb`;

/** The model's configurations (catalog configs with a Config #), or none. */
export const configsOf = (model: Model): (ModelVariant & { configCode: string })[] =>
  model.variants.filter((v): v is ModelVariant & { configCode: string } => !!v.configCode && v.price > 0 && v.length != null);

/**
 * The build & price input for a model built from its catalog configurations, in place of a Shopify price file.
 * Step 1 offers each Length, then the Axle Package (axles with their tires; the Platform joins it when a model
 * has more than one). Catalog options are Included (ticked, locked) or add-ons. Public prices only.
 */
export function configsFile(model: Model, palette: [string, string][]): BuildPriceFile | undefined {
  const configs = configsOf(model);
  if (!configs.length) return undefined;
  const platforms = new Set(configs.map((c) => c.platform).filter(Boolean));
  const multiPlatform = platforms.size > 1;
  // Roll off bases carry their lift ("Scissor Lift", "Telescopic Lift") and dumps their side height ("2' Sides")
  // where other models carry a platform.
  const platformLabel = [...platforms].every((p) => /\blift$/i.test(p!)) ? "LIFT"
    : [...platforms].every((p) => /\bsides$/i.test(p!)) ? "SIDE HEIGHT" : "PLATFORM";
  // A dump's side height is its own row of cards beside the axle setup, never folded into the axle card (owner).
  const splitPlatform = multiPlatform && platformLabel === "SIDE HEIGHT";

  // Models without axles (roll off bins): the size card shows capacity in place of an axle package.
  const noAxles = configs.every((c) => !c.axlePackage && !c.axleCount);
  const tank = /\btank/i.test(model.title);
  const yards = (c: ModelVariant) => (c.cubicYards ? `${c.cubicYards} cubic yards` : "");
  const variants: BPVariant[] = configs.map((c) => ({
    sku: c.configCode,
    length: c.length!,
    col: 0,
    name: c.title,
    // "(2) 7K Axles, 14 ply tires": the axles on the card's first line, tires and payload under them.
    axleLabel: noAxles
      ? yards(c) || c.title
      : [multiPlatform && !splitPlatform ? c.platform : "", (c.axlePackage || c.title).split(",")[0].trim()].filter(Boolean).join(" · "),
    axleNote: noAxles
      ? (c.widthIn ? `${c.widthIn}" wide` : undefined)
      : [(c.axlePackage ?? "").split(",").slice(1).join(",").trim(), c.payloadLbs ? `${lbs(c.payloadLbs)} payload` : ""].filter(Boolean).join(" · ") || undefined,
    gvwr: c.gvwrLbs ? lbs(c.gvwrLbs) : undefined,
    axleCount: c.axleCount,
    axleRating: c.axleRatingLbs ? c.axleRatingLbs / 1000 : undefined,
    platform: splitPlatform ? c.platform : undefined,
    price: c.price,
  }));

  // An add-on with no price is priced on the quote ("Quote for price"), as the live files' QUOTE options.
  const quote = (o: { kind: string; price?: number }) => o.kind !== "included" && !o.price;
  const options: BPOption[] = (model.options ?? []).map((o, i) => ({
    id: "",
    desc: o.details ? `${o.name} (${o.details})` : o.name,
    section: sectionOf(o.name),
    unit: o.kind === "included" ? "INCLUDED" : quote(o) ? "QUOTE" : null,
    ...(quote(o) && { quoteLabel: "Quote for price" }),
    col: -1,
    price: o.kind === "included" ? 0 : (o.price ?? 0),
    value: o.kind === "included" && o.price ? o.price : undefined,
    skus: o.configCodes.length ? o.configCodes : undefined,
    oneOf: `opt${i}`,
  }));

  // "Standard features" in the build summary: each configuration's own facts (included options are added there too).
  const standard: BPStandard[] = configs.flatMap((c): BPStandard[] => {
    const only = configs.length > 1 ? [c.configCode] : undefined;
    // A tank trailer has no deck: its length and width sit under "TRAILER".
    const top = noAxles ? "BIN" : tank ? "TRAILER" : "DECK";
    const rows: [string, string, string | undefined][] = [
      [top, "LENGTH", `${c.length}'`],
      [top, "WIDTH", c.widthIn ? `${c.widthIn}"` : undefined],
      [top, platformLabel, c.platform],
      [top, "CAPACITY", c.cubicYards ? `${c.cubicYards} cubic yards` : undefined],
      ["RUNNING GEAR", "AXLE PACKAGE", c.axlePackage],
      ["WEIGHT RATINGS", "GVWR", c.gvwrLbs ? lbs(c.gvwrLbs) : undefined],
      ["WEIGHT RATINGS", "PAYLOAD", c.payloadLbs ? lbs(c.payloadLbs) : undefined],
    ];
    return rows.filter((r): r is [string, string, string] => !!r[2]).map((r) => [r[0], r[1], r[2], only]);
  });

  return {
    model: model.brand ?? "",
    code: model.model ?? model.handle,
    pull: /bumper/i.test(model.pullType ?? "") ? "BP" : "GN",
    name: model.title,
    title: model.title,
    category: model.category,
    brand: model.brand,
    variants,
    options,
    standard,
    palette,
    variantLabel: noAxles ? "Size" : splitPlatform ? "Axle Setup" : "Axle Package",
    platformLabel: splitPlatform ? "Side Wall Height" : undefined,
    // A bin: one card per length, its capacity under it.
    ...(noAxles && { noun: "bin" }),
    // A tanker: "Configure your tanker", "Choose your size, color and options".
    ...(!noAxles && tank && { noun: "tanker" }),
    ...(noAxles && configs.length > 1 && {
      step1Heading: "Size",
      step1Help: "Every size includes all standard features. Pick the length that fits your loads.",
    }),
    flatOptions: true,
    // Opens on the first configuration in catalog order (the live files' defaultSku).
    defaultSku: configs[0].configCode,
    priceWord: "Price",
    // One configuration: step 1 is "Size" with one card, as the live single-build price files have it.
    ...(configs.length === 1 && {
      step1Heading: "Size",
      step1Help: `One ${configs[0].length}′ build with ${(configs[0].axlePackage || "").split(",")[0].trim() || "its axles"} and every standard feature included.`,
    }),
  };
}

const orList = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`);
const andList = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const uniq = <T,>(xs: (T | undefined)[]) => [...new Set(xs.filter((x): x is T => x != null))];

/**
 * Product Details rows that come from the configurations, so they follow the catalog configs:
 * LENGTH, WIDTH, AXLE OPTIONS (or AXLES), TIRES, AXLE COUNT, when a model has more than one. Other rows stay as written.
 */
export function withConfigSpecs(model: Model): Model {
  const configs = configsOf(model);
  if (configs.length < 2) return model; // one config: the written rows say it better ("Super single")
  const axle = (c: ModelVariant) =>
    c.axleRatingLbs ? `${c.axleCount ? `(${c.axleCount}) ` : ""}${c.axleRatingLbs / 1000}K${/derated/i.test(c.axlePackage ?? "") ? " derated" : ""}` : undefined;
  const short = (c: ModelVariant) => (c.axleRatingLbs ? `${c.axleRatingLbs / 1000}K` : undefined);
  const plies = uniq(configs.map((c) => c.tirePly)).sort((a, b) => a - b);
  const values: Record<string, string | undefined> = {
    LENGTH: orList(uniq(configs.map((c) => c.length)).sort((a, b) => a - b).map((l) => `${l}'`)) || undefined,
    WIDTH: orList(uniq(configs.map((c) => c.widthIn)).map((w) => `${w}"`)) || undefined,
    "AXLE OPTIONS": orList(uniq(configs.map(axle))) || undefined,
    "AXLE COUNT": orList(uniq(configs.map((c) => c.axleCount)).map(String)) || undefined,
    TIRES: plies.length === 1
      ? `${plies[0]} ply`
      : plies.length ? plies.map((p) => `${p} ply (${andList(uniq(configs.filter((c) => c.tirePly === p).map(short)))})`).join(", ") : undefined,
  };
  // When axles follow the length: "(2) 8K on 36' and 40', (3) 7K on 44'".
  const lengthsOf = (a: string) => uniq(configs.filter((c) => axle(c) === a).map((c) => c.length)).sort((x, y) => x - y);
  const axleList = uniq(configs.map(axle)).sort((x, y) => lengthsOf(x)[0] - lengthsOf(y)[0]);
  const byLength = uniq(configs.map((c) => c.length)).length > 1 && axleList.length > 1 && axleList.every((a) =>
    configs.filter((c) => lengthsOf(a).includes(c.length!)).every((c) => axle(c) === a));
  values.AXLES = byLength ? axleList.map((a) => `${a} on ${andList(lengthsOf(a).map((l) => `${l}'`))}`).join(", ") : values["AXLE OPTIONS"];
  const key = (label: string) => label.replace(/:\s*$/, "").trim().toUpperCase();
  return {
    ...model,
    details: model.details.map((g) => ({
      ...g,
      rows: g.rows.map((r) => (values[key(r.label)] ? { ...r, value: values[key(r.label)]! } : r)),
    })),
  };
}

/** "Black (#000000), Gray (#808080)" → "Black, Gray": color codes draw swatches, they are never shown as text. */
export const withoutColorCodes = (text: string) => text.replace(/\s*\(#[0-9a-f]{3,8}\)/gi, "");

/** The COLORS spec row lists the model's catalog colors (by name) when the model has picked them. */
export function withCatalogColors(model: Model): Model {
  if (!model.colors?.length) return model;
  const names = model.colors.map((c) => c.name).join(", ");
  return { ...model, details: model.details.map((g) => ({ ...g, rows: g.rows.map((r) => (/^colou?rs?:?$/i.test(r.label.trim()) ? { ...r, value: names } : r)) })) };
}
