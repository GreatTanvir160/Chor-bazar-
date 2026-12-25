import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only use standalone output for Docker/VPS self-hosting, not on Vercel
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
};

export default nextConfig;
