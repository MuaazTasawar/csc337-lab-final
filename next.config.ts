import type { NextConfig } from "next";

// cacheComponents stays off on purpose: with it on, Next.js refuses the per-page
// `revalidate` and `dynamic` settings that DECISIONS.md is built on.
const nextConfig: NextConfig = {
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
