import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow local loopback hosts so Playwright (and other automation browsers)
  // can reach dev resources such as HMR without cross-origin blocking.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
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
};

export default nextConfig;
