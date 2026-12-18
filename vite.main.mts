import { builtinModules } from 'node:module';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
const nodeExternals = [
  ...builtinModules,
  ...builtinModules.map((mod) => `node:${mod}`),
];

export default defineConfig({
  define: {
    __BEAM_GOOGLE_CLIENT_ID__: JSON.stringify(process.env.BEAM_GOOGLE_CLIENT_ID ?? ''),
    __BEAM_GOOGLE_CLIENT_SECRET__: JSON.stringify(process.env.BEAM_GOOGLE_CLIENT_SECRET ?? ''),
    __BEAM_SPOTIFY_CLIENT_ID__: JSON.stringify(process.env.BEAM_SPOTIFY_CLIENT_ID ?? ''),
  },
  resolve: {
    alias: {
      '@core': resolve(root, 'src/core'),
      '@shared': resolve(root, 'src/shared'),
    },
  },
  build: {
    outDir: resolve(root, 'dist/main'),
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    target: 'node22',
    lib: {
      entry: resolve(root, 'src/main/index.ts'),
      formats: ['cjs'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: ['electron', 'better-sqlite3', 'electron-updater', ...nodeExternals],
    },
  },
});
