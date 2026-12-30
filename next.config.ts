import type { NextConfig } from "next";

// Static export: `npm run build` writes plain HTML/CSS/JS to ./out,
// ready to upload to static hosting (the live site is on Hostinger).
const nextConfig: NextConfig = {
  // Only for the build: in `next dev` it turns any unknown address (a stray /icon.png, say) into a 500 instead of a 404.
  output: process.env.NODE_ENV === "production" ? "export" : undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
