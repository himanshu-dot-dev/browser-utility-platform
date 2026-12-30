import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site.config';

export const prerender = true;

export const GET: APIRoute = () => {
  const lines = siteConfig.isPreviewDeployment
    ? [
        'User-agent: *',
        'Disallow: /',
      ]
    : [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${siteConfig.sitemapUrl}`,
      ];

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
