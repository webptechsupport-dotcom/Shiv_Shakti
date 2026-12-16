import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  ...(process.env.ADMIN_BASE_PATH
    ? { basePath: process.env.ADMIN_BASE_PATH }
    : {}),
};

export default nextConfig;
