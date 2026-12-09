import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.124.5",
    "192.168.225.83",
    "localhost",
    "127.0.0.1",
  ],
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "gdxr\\.online" }],
      destination: "https://www.gdxr.online/:path*",
      permanent: true,
    },
  ],
  headers: async () => {
    return [
      {
        source: "/landing-pages/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Optimized assets use content-hashed names, so immutable caching is safe.
        source: "/landing-pages/optimized/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/brochure",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
          {
            key: "Link",
            value: '<https://www.gdxr.online/brochure>; rel="canonical"',
          },
        ],
      },
      {
        source: "/documents/GENESIS_6_BROCHURE_.pdf",
        headers: [
          {
            key: "Link",
            value: '<https://www.gdxr.online/brochure>; rel="canonical"',
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
