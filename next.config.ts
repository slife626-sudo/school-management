import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["bcryptjs"],
  eslint: { ignoreDuringBuilds: true },
  // ছবি/PDF আপলোডের জন্য (Vercel-এর সর্বোচ্চ সীমা ~৪.৫MB)
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
