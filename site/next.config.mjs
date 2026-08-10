import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(import.meta.dirname, '..'),
    resolveAlias: {
      'lucide-react': './node_modules/lucide-react',
      'lucide-react/*': './node_modules/lucide-react/*',
      react: './node_modules/react',
      'react/*': './node_modules/react/*',
      'react-dom': './node_modules/react-dom',
      'react-dom/*': './node_modules/react-dom/*',
    },
  },
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
