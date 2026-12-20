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
  // Shopify's internal roll off builder products (the base trailers and the bin) were never meant to be shopped on
  // their own; their old links go to the roll off builds collection (owner, 1.37).
  async redirects() {
    const h = "stryker-(?:bumper-pull-roll-off-trailer|gooseneck-roll-off-trailer|roll-off-bin)-build-to-order";
    return [
      { source: `/products/:handle(${h})`, destination: "/collections/roll-off-builds", permanent: true },
      { source: `/collections/:collection/products/:handle(${h})`, destination: "/collections/roll-off-builds", permanent: true },
    ];
  },
  // Preview deployments must not be indexed; production sets SITE_INDEXABLE=1 at cut-over.
  async headers() {
    return process.env.SITE_INDEXABLE === "1" ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
