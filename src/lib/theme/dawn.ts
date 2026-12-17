/**
 * Reads the parts of a Dawn 15 `config/settings_data.json` ("current") that the
 * storefront needs, and turns them into CSS custom properties with the same
 * names Dawn uses, so styles ported from the Liquid theme keep working.
 *
 * Feed it the dealer's live theme settings unchanged; don't hand-edit values.
 */

export interface DawnScheme {
  background: string;
  background_gradient?: string;
  text: string;
  button: string;
  button_label: string;
  secondary_button_label: string;
  shadow: string;
}

export type DawnSettings = Record<string, unknown> & {
  color_schemes: Record<string, { settings: DawnScheme }>;
  type_header_font: string;
  type_body_font: string;
};

/** Dawn font handles look like "poppins_n4" (family, normal/italic, weight/100). */
export function parseFontHandle(handle: string): { family: string; weight: number; style: "normal" | "italic" } {
  const m = /^(.+)_([ni])(\d)$/.exec(handle);
  if (!m) return { family: handle, weight: 400, style: "normal" };
  const family = m[1]
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return { family, weight: Number(m[3]) * 100, style: m[2] === "i" ? "italic" : "normal" };
}

/** "#cc1e4a" → "204, 30, 74"; "rgba(0,0,0,0)" → "0, 0, 0". Dawn stores channels this way. */
export function toRgbChannels(color: string): string {
  const c = color.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h, 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }
  const rgb = /^rgba?\(([^)]+)\)$/i.exec(c);
  if (rgb) return rgb[1].split(",").slice(0, 3).map((x) => x.trim()).join(", ");
  throw new Error(`Unsupported color "${color}"`);
}

const num = (s: DawnSettings, key: string, fallback = 0): number =>
  typeof s[key] === "number" ? (s[key] as number) : fallback;

/**
 * Dawn's border/shadow groups share one shape: `<key>_border_thickness`, `<key>_shadow_*`, …
 * `css` is the custom-property prefix Dawn's theme.liquid emits for that group.
 */
function surface(s: DawnSettings, key: string, css: string, radiusKey: string) {
  const shadow = num(s, `${key}_shadow_opacity`);
  return {
    [`--${css}-radius`]: `${num(s, radiusKey)}px`,
    [`--${css}-border-width`]: `${num(s, `${key}_border_thickness`)}px`,
    [`--${css}-border-opacity`]: `${num(s, `${key}_border_opacity`) / 100}`,
    [`--${css}-shadow-opacity`]: `${shadow / 100}`,
    [`--${css}-shadow-visible`]: shadow > 0 ? "1" : "0",
    [`--${css}-shadow-horizontal-offset`]: `${num(s, `${key}_shadow_horizontal_offset`)}px`,
    [`--${css}-shadow-vertical-offset`]: `${num(s, `${key}_shadow_vertical_offset`)}px`,
    [`--${css}-shadow-blur-radius`]: `${num(s, `${key}_shadow_blur`)}px`,
  };
}

export interface ThemeTokens {
  root: Record<string, string>;
  schemes: Record<string, Record<string, string>>;
  fonts: { heading: ReturnType<typeof parseFontHandle>; body: ReturnType<typeof parseFontHandle> };
  badgeSchemes: { sale?: string; soldOut?: string };
}

export function dawnToTokens(s: DawnSettings): ThemeTokens {
  const heading = parseFontHandle(s.type_header_font);
  const body = parseFontHandle(s.type_body_font);

  const gridH = num(s, "spacing_grid_horizontal", 8);
  const gridV = num(s, "spacing_grid_vertical", 8);
  const sections = num(s, "spacing_sections");
  const bodyScale = num(s, "body_scale", 100);

  // Names and units follow Dawn 15's layout/theme.liquid (1rem = 10px there and here).
  const root: Record<string, string> = {
    "--font-heading-family": `"${heading.family}", sans-serif`,
    "--font-heading-weight": String(heading.weight),
    "--font-heading-style": heading.style,
    "--font-body-family": `"${body.family}", sans-serif`,
    "--font-body-weight": String(body.weight),
    "--font-body-weight-bold": String(Math.min(body.weight + 300, 1000)),
    "--font-body-style": body.style,
    "--font-body-scale": String(bodyScale / 100),
    "--font-heading-scale": String(num(s, "heading_scale", 100) / bodyScale),
    "--page-width": `${num(s, "page_width", 1200) / 10}rem`,
    "--spacing-sections-desktop": `${sections}px`,
    "--spacing-sections-mobile": `${sections < 24 ? sections : Math.max(20, Math.round(sections * 0.7))}px`,
    "--grid-desktop-horizontal-spacing": `${gridH}px`,
    "--grid-desktop-vertical-spacing": `${gridV}px`,
    "--grid-mobile-horizontal-spacing": `${gridH / 2}px`,
    "--grid-mobile-vertical-spacing": `${gridV / 2}px`,
    "--badge-corner-radius": `${num(s, "badge_corner_radius", 4) / 10}rem`,
    ...surface(s, "buttons", "buttons", "buttons_radius"),
    ...surface(s, "inputs", "inputs", "inputs_radius"),
    ...surface(s, "variant_pills", "variant-pills", "variant_pills_radius"),
    ...surface(s, "card", "product-card", "card_corner_radius"),
    ...surface(s, "collection_card", "collection-card", "collection_card_corner_radius"),
    ...surface(s, "blog_card", "blog-card", "blog_card_corner_radius"),
    ...surface(s, "media", "media", "media_radius"),
    ...surface(s, "text_boxes", "text-boxes", "text_boxes_radius"),
    ...surface(s, "popup", "popup", "popup_corner_radius"),
    ...surface(s, "drawer", "drawer", "drawer_corner_radius"),
    "--product-card-image-padding": `${num(s, "card_image_padding") / 10}rem`,
    "--product-card-text-alignment": String(s.card_text_alignment ?? "left"),
    "--collection-card-image-padding": `${num(s, "collection_card_image_padding") / 10}rem`,
    "--collection-card-text-alignment": String(s.collection_card_text_alignment ?? "left"),
  };

  const schemes: ThemeTokens["schemes"] = {};
  for (const [id, { settings: c }] of Object.entries(s.color_schemes)) {
    schemes[id] = {
      "--color-background": toRgbChannels(c.background),
      "--gradient-background": c.background_gradient || c.background,
      "--color-foreground": toRgbChannels(c.text),
      "--color-button": toRgbChannels(c.button),
      "--color-button-text": toRgbChannels(c.button_label),
      "--color-secondary-button-text": toRgbChannels(c.secondary_button_label),
      "--color-shadow": toRgbChannels(c.shadow),
    };
  }

  const first = Object.values(s.color_schemes)[0]?.settings;
  if (first) {
    root["--color-base-accent-1"] = toRgbChannels(first.button);
    root["--color-base-text"] = toRgbChannels(first.text);
    root["--color-base-background-1"] = toRgbChannels(first.background);
  }

  const pick = (key: string) => {
    const v = s[key];
    return typeof v === "string" && v in schemes ? v : undefined;
  };

  return { root, schemes, fonts: { heading, body }, badgeSchemes: { sale: pick("sale_badge_color_scheme"), soldOut: pick("sold_out_badge_color_scheme") } };
}

/** CSS text for a <style> tag: root tokens plus one `.color-<scheme>` class per scheme. */
export function tokensToCss(t: ThemeTokens, extra: Record<string, string> = {}): string {
  const decl = (vars: Record<string, string>) =>
    Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n");
  const blocks = [`:root {\n${decl({ ...t.root, ...extra })}\n}`];
  for (const [id, vars] of Object.entries(t.schemes)) {
    blocks.push(`.color-${id} {\n${decl(vars)}\n}`);
  }
  return blocks.join("\n");
}
