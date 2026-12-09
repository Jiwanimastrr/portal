/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: '/pickall',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
