import type { NextConfig } from 'next';

import { joinUrl } from './src/utils/url';

const securityHeaders = [
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'geolocation=()',
  },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') {
      return [];
    }

    const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://127.0.0.1:5000';
    return [
      {
        source: '/api/:path*',
        destination: joinUrl(backendApiUrl, '/api/:path*'),
      },
    ];
  },
};

export default nextConfig;
