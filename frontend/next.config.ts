import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "vnhrwlaminaefpwukaei.supabase.co",
        pathname: "/storage/v1/object/public/property-images/**",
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
