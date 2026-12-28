import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    // WebP only: AVIF takes several times longer to make, and the first visitor to each photo waits for it.
    formats: ["image/webp"],
    // Our photos are at most about 1500 px wide, so the larger default sizes only made every page heavier.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 2678400,
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  headers: async () => [{ source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
  // "Borio" is called Cookies now; its addresses were live for a short while.
  redirects: async () => ["coconut", "marshmallow"].map((x) => ({ source: `/:locale(ar|en)/recipes/${x}-borio-milkshake`, destination: `/:locale/recipes/${x}-cookies-milkshake`, permanent: true })),
  serverExternalPackages: ["sharp"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
