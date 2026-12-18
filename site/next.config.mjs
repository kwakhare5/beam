import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(import.meta.dirname, '..'),
    resolveAlias: {
      'lucide-react': './site/node_modules/lucide-react',
      'lucide-react/*': './site/node_modules/lucide-react/*',
      react: './site/node_modules/react',
      'react/*': './site/node_modules/react/*',
      'react-dom': './site/node_modules/react-dom',
      'react-dom/*': './site/node_modules/react-dom/*',
    },
  },
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
