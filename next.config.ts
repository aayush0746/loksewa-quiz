import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/quiz",
  async redirects() {
    return [
      {
        source: "/",
        destination: "/quiz",
        basePath: false,
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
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
