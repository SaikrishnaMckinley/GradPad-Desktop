import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    // Post create/edit Server Actions send multipart media (default limit is 1 MB).
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "gradpad-staging-uploads.s3.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api-staging.gradpad.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "app.gradpad.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "dev-app.gradpad.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "development.gradpad.io",
        pathname: "/**",
      },
    ],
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
