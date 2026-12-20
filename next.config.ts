import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Unit photos are served from Shopify's CDN until PRO serves them directly.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" },
      // Photos uploaded in the trailer catalog.
      { protocol: "https", hostname: "ackhsorhrygptwhzwzpx.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  // Shopify also serves every product under a collection (/collections/<handle>/products/<handle>); those links keep
  // working and show the product page, whose canonical is /products/<handle> (1.33).
  async rewrites() {
    return [{ source: "/collections/:collection/products/:handle", destination: "/products/:handle" }];
  },
  // Preview deployments must not be indexed; production sets SITE_INDEXABLE=1 at cut-over.
  async headers() {
    return process.env.SITE_INDEXABLE === "1" ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
