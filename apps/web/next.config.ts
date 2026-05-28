import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@op/ui', '@op/types', '@op/utils'],
};

export default nextConfig;
