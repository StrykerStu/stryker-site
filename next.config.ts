import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Unit photos are served from Shopify's CDN until PRO serves them directly.
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }],
  },
};

export default nextConfig;
