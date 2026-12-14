import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // photos uploaded from the author cabinet
      bodySizeLimit: "150mb",
    },
  },
};

export default nextConfig;
