import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Remove development indicators and optimize for production look
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  compiler: {
    removeConsole: false, // Keep console logs for debugging
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
