import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // Sizes pictures at Cloudinary rather than through this server: see lib/image-loader.ts.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [360, 480, 640, 828, 1080, 1440],
    imageSizes: [64, 96, 128, 256],
  },
  poweredByHeader: false,
  // A page just visited opens again from memory for 30 seconds. Saving anything through a form clears it.
  experimental: { staleTimes: { dynamic: 30 } },
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};
export default config;
