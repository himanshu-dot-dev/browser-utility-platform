import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildCanonicalUrl, siteConfig } from '@/config/site.config';
import { mvpTools } from '@/registry/tools';

export const prerender = true;

export const GET: APIRoute = async () => {
  const liveTools = mvpTools.filter((tool) => tool.status === 'live');
  const guides = (await getCollection('guides')).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );

  const lines: string[] = [
    `# ${siteConfig.brandName}`,
    '',
    `> ${siteConfig.description} All file transformations run inside browser Web Workers and WebAssembly on the visitor's own device with zero server uploads and no user accounts.`,
    '',
    '## Architecture & Guarantees',
    '- Execution model: 100% client-side static site (Web Workers, OffscreenCanvas, @jsquash WASM codecs, @cantoo/pdf-lib, PDF.js, exifr, fflate).',
    '- Privacy promise: 0 file bytes are transmitted over the network during tool execution.',
    '- Cost & limits: Free to use without registration, watermarks, or daily server task quotas (bounded only by local device RAM).',
    '',
  ];

  for (const cat of siteConfig.categories) {
    const toolsInCat = liveTools.filter((t) => t.category === cat.slug);
    if (toolsInCat.length === 0) continue;
    lines.push(`## ${cat.label}`);
    lines.push(`${cat.description}`);
    lines.push('');
    for (const tool of toolsInCat) {
      const url = buildCanonicalUrl(`/${tool.category}/${tool.slug}/`);
      lines.push(`- [${tool.name}](${url}): ${tool.summary} (Formats: ${tool.formats.join(', ')})`);
    }
    lines.push('');
  }

  lines.push('## Technical Guides');
  for (const guide of guides) {
    const url = buildCanonicalUrl(`/guides/${guide.id}/`);
    lines.push(`- [${guide.data.title}](${url}): ${guide.data.description}`);
  }
  lines.push('');

  lines.push('## Verification & Trust Pages');
  for (const item of siteConfig.trustNav) {
    lines.push(`- [${item.label}](${buildCanonicalUrl(item.href)})`);
  }

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
