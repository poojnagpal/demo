import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@feature-flag-removal-sandbox/analytics",
    "@feature-flag-removal-sandbox/feature-flags",
    "@feature-flag-removal-sandbox/shared"
  ],
  env: {
    NEXT_PUBLIC_DEFAULT_CHECKOUT_FLAG: "new_checkout"
  }
};

export default nextConfig;
