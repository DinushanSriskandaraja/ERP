import type { NextConfig } from "next";

// Trigger Next.js compiler config reload after proxy migration
const nextConfig: NextConfig = {
  serverExternalPackages: ['pdfkit'],
  output: 'standalone',
};

export default nextConfig;
