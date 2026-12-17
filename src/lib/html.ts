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
