import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // 書影は外部URL（OpenBD等）を表示するため remotePatterns で許可する。
    // MVPでは next/image を使わず通常の <img> を使うが、将来の最適化に備えて残す。
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
