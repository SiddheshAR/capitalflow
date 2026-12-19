import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
  const bffUrl = process.env.BFF_URL;

  if (!bffUrl) {
    throw new Error("BFF_URL is required");
  }

  return [
    {
      source: "/api/:path*",
      destination: `${bffUrl}/api/:path*`,
    },
    {
      source: "/auth/:path*",
      destination: `${bffUrl}/auth/:path*`,
    },
  ];
},
};

export default nextConfig;
