import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/gallery", destination: "/templates", permanent: false },
      { source: "/studio", destination: "/templates", permanent: false },
      { source: "/account", destination: "/dashboard/settings", permanent: false },
    ];
  },
};

export default nextConfig;
