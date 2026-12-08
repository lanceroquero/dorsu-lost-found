import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets other devices on your Wi-Fi use the dev server (192.168.x.x addresses)
  allowedDevOrigins: ["192.168.254.107", "192.168.254"],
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
