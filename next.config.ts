import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio estático (S3 + CloudFront, ver .agents/working-progress/items/006-*): la app es 100% client-side.
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
