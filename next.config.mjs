/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["agentic-89be276d.vercel.app"]
    }
  }
};

export default nextConfig;
