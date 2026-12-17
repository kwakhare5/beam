import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(import.meta.dirname, '..'),
  },
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
