/**
 * Minimal HTML allowlist for unit descriptions from PRO: keeps a few formatting
 * tags (without attributes) and drops everything else, including scripts.
 */
const ALLOWED = new Set(["p", "br", "ul", "ol", "li", "div", "strong", "b", "em", "i", "h3", "h4"]);

export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|template)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-zA-Z0-9]+)\b[^>]*>/g, (tag, name: string) => {
      const n = name.toLowerCase();
      if (!ALLOWED.has(n)) return "";
      if (n === "br") return "<br>";
      return tag.startsWith("</") ? `</${n}>` : `<${n}>`;
    })
    .replace(/<(?![a-z/])/gi, "&lt;")
    .replace(/(?:<br>\s*)+(<\/(p|div|li)>)/g, "$1"); // trailing <br>s inside blocks
}

const RICH_ALLOWED = new Set([
  "p", "br", "ul", "ol", "li", "div", "strong", "b", "em", "i", "u", "h2", "h3", "h4", "h5", "blockquote",
  "table", "thead", "tbody", "tr", "th", "td", "a",
]);

/** Keeps a link only if it is site-relative, http(s), mailto or tel. */
function safeHref(raw: string): string | undefined {
  const href = raw.replace(/&amp;/g, "&").trim();
  if (/^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(href)) return href.replace(/"/g, "%22");
  return undefined;
}

/**
 * Allowlist for page and policy content copied from Shopify: formatting tags without
 * attributes, plus links (href only; links off the site open in a new tab). Scripts,
 * styles, iframes, meta tags and inline styles are dropped.
 */
export function sanitizeRichHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|template|noscript)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g, (tag, name: string, attrs: string) => {
      const n = name.toLowerCase();
      if (!RICH_ALLOWED.has(n)) return "";
      if (n === "br") return "<br>";
      if (tag.startsWith("</")) return `</${n}>`;
      if (n === "a") {
        const m = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
        const href = m ? safeHref(m[1] ?? m[2] ?? "") : undefined;
        if (!href) return "<a>";
        return /^https?:/i.test(href) ? `<a href="${href}" target="_blank" rel="noopener">` : `<a href="${href}">`;
      }
      return `<${n}>`;
    })
    .replace(/<(?![a-z/])/gi, "&lt;")
    .replace(/<(p|div|li)>\s*<\/\1>/g, "") // empty blocks left by dropped tags
    .replace(/(?:<br>\s*)+(<\/(p|div|li)>)/g, "$1");
}
