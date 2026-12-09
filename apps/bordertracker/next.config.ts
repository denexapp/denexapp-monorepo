import type { NextConfig } from 'next';
import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: { mode: 'auto' },
});

const nextConfig: NextConfig = {
  transpilePackages: ['@denexapp/ciri-ui'],
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.bordertracker.app',
          },
        ],
        destination: 'https://bordertracker.app/:path*',
        permanent: true,
      },
    ];
  },
};

export default withVanillaExtract(nextConfig);
