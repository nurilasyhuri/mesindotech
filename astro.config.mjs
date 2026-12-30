import { defineConfig, fontProviders } from 'astro/config';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

const useNodeAdapter = process.env.ASTRO_ADAPTER === 'node';

export default defineConfig({
  output: 'server',
  adapter: useNodeAdapter
    ? node({ mode: 'standalone' })
    : vercel({
        excludeFiles: [
          './node_modules/@electric-sql/pglite/dist/pglite.wasm',
          './node_modules/@electric-sql/pglite/dist/pglite.data',
          './node_modules/@electric-sql/pglite/dist/pglite.js',
          './node_modules/@electric-sql/pglite/dist/index.js',
        ],
      }),
  security: {
    // Astro 7 built-in checkOrigin compares Origin vs url.origin which breaks behind
    // proxies or 127.0.0.1 vs localhost. src/middleware.ts enforces strict Host-matching
    // Origin check + session-bound CSRF tokens on every mutating request.
    checkOrigin: false,
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-display-face',
      weights: ['500 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-sans-face',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
    },
  ],
});
