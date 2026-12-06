import { readFileSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Serves the local scanner's output at /signals.json during dev and preview
 * only. The file lives in .local/ rather than public/ so that a production
 * build cannot carry private repo paths and backlog text to a public URL.
 */
function localSignals(): Plugin {
  const serve = (req: { url?: string }, res: ServerResponse, next: () => void) => {
    if (!req.url?.startsWith('/signals.json')) return next();
    try {
      res.setHeader('Content-Type', 'application/json');
      res.end(readFileSync('.local/signals.json'));
    } catch {
      res.statusCode = 404;
      res.end('{}');
    }
  };
  return {
    name: 'local-signals',
    configureServer(s) {
      s.middlewares.use(serve);
    },
    configurePreviewServer(s) {
      s.middlewares.use(serve);
    },
  };
}

export default defineConfig({
  plugins: [
    localSignals(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // The shell must be servable from cache with zero network. Everything the
      // app needs at boot is precached; there is nothing else to fetch.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: '/index.html',
      },
      manifest: {
        name: 'brain dump',
        short_name: 'dump',
        description: 'Capture first. Everything else is optional.',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0f1115',
        theme_color: '#0f1115',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  define: {
    __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ')),
  },
  build: {
    target: 'es2022',
  },
});
