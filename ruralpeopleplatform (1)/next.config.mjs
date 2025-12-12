/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ["@ai-sdk/xai"],
    serverRuntimeConfig: {
      XAI_API_KEY: process.env.XAI_API_KEY,
    },
  },
}

export default nextConfig
