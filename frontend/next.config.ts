import type { NextConfig } from "next";
import path from "path";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
  ...(isGithubPages
    ? {
        output: "export",
        basePath: "/Credit-Card-Fraud-Detection",
        trailingSlash: true,
        distDir: ".next-pages",
      }
    : {}),
};

export default nextConfig;
