import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The chat assistant was removed; send old links and Google traffic to the finder.
    return [
      { source: '/chat', destination: '/find-my-laptop', permanent: true },
      // Old June quiz result page (now replaced by the finder)
      { source: '/result', destination: '/find-my-laptop', permanent: true },
    ]
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
      },
    ],
  },
};

export default nextConfig;
