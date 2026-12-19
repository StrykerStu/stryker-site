/**
 * Health check for the catalog connection: is it configured, and what does the catalog answer?
 * Shows the host and the catalog's own status and message, never the key.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.CATALOG_URL?.trim();
  const key = process.env.CATALOG_KEY?.trim();
  const out: Record<string, unknown> = {
    urlSet: Boolean(url), keySet: Boolean(key),
    keyKind: key ? (key.startsWith("sb_publishable_") ? "publishable" : key.startsWith("sb_secret_") ? "SECRET - remove it" : "other") : null,
    keyLength: key?.length ?? 0,
  };
  if (url) {
    try { out.host = new URL(url).host; out.path = new URL(url).pathname; } catch { out.host = "not a valid URL"; }
  }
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
