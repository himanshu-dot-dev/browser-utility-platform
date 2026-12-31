import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site.config';

export const prerender = true;

export const GET: APIRoute = () => {
  // On preview/staging hosts, allow crawling so Googlebot can observe X-Robots-Tag and meta noindex, follow,
  // while omitting the Sitemap directive so staging URLs are never advertised for indexing.
  const lines = siteConfig.isPreviewDeployment
    ? [
        'User-agent: *',
        'Allow: /',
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
