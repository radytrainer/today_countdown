import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false, // the badge would sit on top of the mobile navigation
  turbopack: { root: path.resolve(".") },
  // Visitors keep photos for a day, then refresh them in the background. Not while developing, where a changed photo should show at once.
  headers: async () => process.env.NODE_ENV === "production"
    ? [{ source: "/scenes/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }]
    : [],
};

export default config;
