import type { NextConfig } from "next";
import path from "path";
const workspaceRoot = path.resolve(__dirname, "../..");


const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
    // outputFileTracingRoot: path.join(__dirname, ".."),
      outputFileTracingRoot: workspaceRoot,
  // turbopack: {
  //   rules: {
  //     "*.css": {
  //       loaders: ["@tailwindcss/turbopack"],
  //       as: "*.css",
  //     },
  //   },
  // },
    turbopack: {
    root: workspaceRoot,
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
