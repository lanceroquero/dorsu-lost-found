import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are turned off on purpose: this app
  // reads the login cookie and the database on almost every page, so every
  // page is dynamic. Leaving them on forces <Suspense> around all of it.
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
