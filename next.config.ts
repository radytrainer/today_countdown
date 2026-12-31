import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false, // the badge would sit on top of the mobile navigation
  turbopack: { root: path.resolve(".") },
};

export default config;
