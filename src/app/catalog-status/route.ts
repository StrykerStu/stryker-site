/**
 * Health check for the catalog connection: is it configured, and what does the catalog answer?
 * Shows the host and the catalog's own status and message, never the key.
 */
import { catalogUrl } from "@/lib/data/catalog";
import themeInfo from "../../../theme.json";

export const dynamic = "force-dynamic";

export async function GET() {
  const raw = process.env.CATALOG_URL ?? "";
  const url = catalogUrl(raw);
  const key = process.env.CATALOG_KEY?.trim();
  const out: Record<string, unknown> = {
    theme: `${themeInfo.version} · ${themeInfo.label}`,
    urlSet: Boolean(raw.trim()), keySet: Boolean(key),
    keyKind: key ? (key.startsWith("sb_publishable_") ? "publishable" : key.startsWith("sb_secret_") ? "SECRET - remove it" : "other") : null,
    keyLength: key?.length ?? 0,
  };
  out.urlValueLength = raw.length;
  out.urlStartsWithHttps = raw.trim().startsWith("https://");
  out.host = url ? new URL(url).host : "not readable";
  if (url && key) {
    try {
      const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/models?select=handle&status=eq.active&limit=1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store",
      });
      out.status = res.status;
      out.answer = (await res.text()).slice(0, 300);
    } catch (e) {
      out.error = String((e as Error).cause ?? e).slice(0, 300);
    }
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
