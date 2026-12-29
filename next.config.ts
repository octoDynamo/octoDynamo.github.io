import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: { globalNotFound: true },
  // Plain files in out/, for GitHub Pages. It has no server to resize images.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
