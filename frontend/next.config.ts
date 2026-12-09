import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async rewrites() {
    const base = process.env.API_BASE_URL?.replace(/\/+$/, "");
    if (!base) throw new Error("Set API_BASE_URL before running or building Next.js.");
    return [{ source: "/backend/:path*", destination: `${base}/:path*` }];
  },
};
export default nextConfig;
