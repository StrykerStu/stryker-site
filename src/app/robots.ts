import type { MetadataRoute } from "next";

/** Previews are not indexed; production sets SITE_INDEXABLE=1 at cut-over. */
export default function robots(): MetadataRoute.Robots {
  return process.env.SITE_INDEXABLE === "1"
    ? { rules: { userAgent: "*", allow: "/" } }
    : { rules: { userAgent: "*", disallow: "/" } };
}
