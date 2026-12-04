import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/admin",
        destination: "/sarr/dashboard",
        permanent: false,
      },
      { source: "/admin/:path*", destination: "/sarr/:path*", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/sarr", destination: "/admin/login" },
      { source: "/sarr/login", destination: "/admin/login" },
      { source: "/sarr/dashboard", destination: "/admin" },
      { source: "/sarr/:path*", destination: "/admin/:path*" },
    ];
  },
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
