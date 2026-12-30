import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const DEFAULT_PREVIEW_URL = 'https://browser-utility-lab-preview.pages.dev';
const siteUrl = (process.env.PUBLIC_SITE_URL || DEFAULT_PREVIEW_URL).replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/preview/') && !page.includes('/404'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    worker: {
      format: 'es',
    },
    optimizeDeps: {
      exclude: [
        '@jsquash/jpeg',
        '@jsquash/webp',
        '@jsquash/png',
        '@jsquash/avif',
        '@jsquash/resize',
        '@neslinesli93/qpdf-wasm',
      ],
    },
  },
});
