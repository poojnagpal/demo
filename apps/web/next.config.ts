import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@feature-flag-removal-sandbox/analytics",
    "@feature-flag-removal-sandbox/feature-flags",
    "@feature-flag-removal-sandbox/shared"
  ],
  env: {
    SEARCH_RERANKER_V1: process.env.SEARCH_RERANKER_V1 ?? "0",
    NEXT_PUBLIC_DEFAULT_CHECKOUT_FLAG: "new_checkout"
  }
};

export default nextConfig;
