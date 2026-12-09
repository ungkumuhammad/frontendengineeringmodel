/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle (.next/standalone) for container / on-prem
  // hosting. Harmless on Vercel.
  output: "standalone",
};

export default nextConfig;
