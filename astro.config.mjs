import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const DEFAULT_SITE_URL = 'https://tabtinker.com';
const siteUrl = (process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

function loadGuideLastModMap() {
  const guidesDir = path.resolve(process.cwd(), 'src/content/guides');
  const map = new Map();
  if (!fs.existsSync(guidesDir)) return map;

  for (const file of fs.readdirSync(guidesDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(guidesDir, file), 'utf8');
    const updated = raw.match(/^updatedAt:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
    const published = raw.match(/^publishedAt:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
    const dateStr = updated || published;
    if (dateStr) {
      map.set(`${siteUrl}/guides/${slug}/`, `${dateStr}T00:00:00.000Z`);
    }
  }
  return map;
}

const guideLastMod = loadGuideLastModMap();
// Deterministic release date for pages updated in the TabTinker launch release (never uses build-time new Date()).
const RELEASE_LAST_MOD = '2026-12-31T00:00:00.000Z';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/preview/') && !page.includes('/404'),
      serialize(item) {
        item.lastmod = guideLastMod.get(item.url) ?? RELEASE_LAST_MOD;
        return item;
      },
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
