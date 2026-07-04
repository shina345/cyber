import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image domains if needed for external avatars
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // TypeScript settings
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
