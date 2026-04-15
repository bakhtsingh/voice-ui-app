import type { NextConfig } from "next";

import path from "path";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@vocalbridgeai/sdk": path.resolve(
        __dirname,
        "node_modules/@vocalbridgeai/sdk/dist/index.js"
      ),
    };
    return config;
  },
};

export default nextConfig;
