import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The chat assistant was removed; send old links and Google traffic to the finder.
    return [
      { source: '/chat', destination: '/find-my-laptop', permanent: true },
      // Old June quiz result page (now replaced by the finder)
      { source: '/result', destination: '/find-my-laptop', permanent: true },
      // Old database-backed pages (site no longer uses a database)
      { source: '/share/:path*', destination: '/find-my-laptop', permanent: true },
      { source: '/admin/:path*', destination: '/', permanent: false },
      { source: '/admin', destination: '/', permanent: false },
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
