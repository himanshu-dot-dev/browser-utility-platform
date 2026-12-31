import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const expectedOrigin = (process.env.PUBLIC_SITE_URL || 'https://tabtinker.com').replace(/\/+$/, '');
const isPreview =
  process.env.PUBLIC_PREVIEW_NOINDEX === 'true' ||
  expectedOrigin.includes('.pages.dev') ||
  expectedOrigin.includes('.workers.dev') ||
  expectedOrigin.includes('localhost');

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkHtml(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractTag(html, regex) {
  const match = html.match(regex);
  return match ? decodeHtmlEntities(match[1].trim()) : '';
}

function run() {
  assert.ok(fs.existsSync(distDir), 'dist/ directory must exist. Run npm run build first.');

  const htmlFiles = walkHtml(distDir);
  assert.ok(htmlFiles.length >= 50, `Expected >= 50 HTML pages, got ${htmlFiles.length}`);

  const routeSet = new Set(
    htmlFiles.map((f) => '/' + path.relative(distDir, f).replace(/\\/g, '/').replace(/index\.html$/, '')),
  );

  const titles = new Map();
  const descriptions = new Map();
  let jsonLdCount = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');
    const is404 = rel === '404.html';

    // 1. Title & meta description checks
    const title = extractTag(html, /<title>([^<]+)<\/title>/i);
    assert.ok(title.length >= 25 && title.length <= 60, `${rel}: <title> length ${title.length} outside [25, 60]: "${title}"`);
    assert.ok(!titles.has(title), `${rel}: duplicate <title> "${title}" (also in ${titles.get(title)})`);
    titles.set(title, rel);

    const desc = extractTag(html, /<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(desc.length >= 110 && desc.length <= 160, `${rel}: meta description length ${desc.length} outside [110, 160]`);
    assert.ok(
      !descriptions.has(desc),
      `${rel}: duplicate meta description (also in ${descriptions.get(desc)})`,
    );
    descriptions.set(desc, rel);

    // 2. Robots, canonical & OG/Twitter checks
    if (is404) {
      assert.ok(html.includes('content="noindex, nofollow"'), '404.html must include noindex, nofollow');
      assert.ok(!html.includes('rel="canonical"'), '404.html must not emit a canonical link');
    } else {
      const canonical = extractTag(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i);
      assert.ok(
        canonical.startsWith(`${expectedOrigin}/`) && canonical.endsWith('/'),
        `${rel}: bad canonical "${canonical}" (expected ${expectedOrigin}/...)`,
      );
      if (!isPreview) {
        assert.ok(!html.includes('name="robots" content="noindex'), `${rel}: unexpected noindex in production`);
        assert.ok(!html.includes('workers.dev'), `${rel}: unexpected workers.dev reference in production HTML`);
      }
    }

    assert.ok(!html.includes('Utility Lab'), `${rel}: leftover "Utility Lab" branding found`);
    assert.ok(html.includes('property="og:title"'), `${rel}: missing og:title`);
    assert.ok(html.includes('property="og:image"'), `${rel}: missing og:image`);
    assert.ok(html.includes('name="twitter:card"'), `${rel}: missing twitter:card`);
    assert.ok(html.includes('name="twitter:image"'), `${rel}: missing twitter:image`);

    // 3. Valid JSON-LD parsing
    const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      const parsed = JSON.parse(m[1]);
      assert.ok(parsed['@context'] === 'https://schema.org', `${rel}: JSON-LD missing schema.org context`);
      const hasGraph = Array.isArray(parsed['@graph']) && parsed['@graph'].every((node) => Boolean(node['@type']));
      assert.ok(Boolean(parsed['@type']) || hasGraph, `${rel}: JSON-LD missing @type or valid @graph`);
      jsonLdCount += 1;
    }

    // 4. Single H1 & non-skipping heading hierarchy
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    assert.equal(h1Count, 1, `${rel}: expected exactly 1 <h1>, found ${h1Count}`);
    const headings = [...html.matchAll(/<(h[1-6])[^>]*>/gi)].map((m) => Number(m[1][1]));
    for (let i = 1; i < headings.length; i++) {
      assert.ok(
        headings[i] - headings[i - 1] <= 1,
        `${rel}: skipped heading level h${headings[i - 1]} -> h${headings[i]}`,
      );
    }

    // 5. Internal link integrity & image alt check
    const links = [...html.matchAll(/<a\s+[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
    for (const href of links) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const clean = href.split('#')[0].split('?')[0];
      assert.ok(
        routeSet.has(clean) || fs.existsSync(path.join(distDir, clean.slice(1))),
        `${rel}: broken internal link "${href}"`,
      );
    }

    const imgs = [...html.matchAll(/<img\s+[^>]*>/gi)].map((m) => m[0]);
    for (const img of imgs) {
      assert.ok(/\balt=/i.test(img), `${rel}: <img> missing alt attribute`);
    }
  }

  // 6. Verify 404.html, _headers, _redirects, sitemap, robots.txt & llms.txt
  assert.ok(fs.existsSync(path.join(distDir, '404.html')), 'dist/404.html missing');
  assert.ok(fs.existsSync(path.join(distDir, '_headers')), 'dist/_headers missing');
  assert.ok(fs.existsSync(path.join(distDir, '_redirects')), 'dist/_redirects missing');

  const robotsPath = path.join(distDir, 'robots.txt');
  assert.ok(fs.existsSync(robotsPath), 'dist/robots.txt missing');
  const robotsText = fs.readFileSync(robotsPath, 'utf8');
  assert.ok(robotsText.includes('User-agent: *'), 'robots.txt missing User-agent directive');
  assert.ok(robotsText.includes('Allow: /'), 'robots.txt should Allow: / so crawlers can read X-Robots-Tag');
  if (!isPreview) {
    assert.ok(robotsText.includes(`Sitemap: ${expectedOrigin}/sitemap-index.xml`), 'robots.txt missing production Sitemap URL');
  }

  const sitemapIndex = path.join(distDir, 'sitemap-index.xml');
  const sitemapChunk = path.join(distDir, 'sitemap-0.xml');
  assert.ok(fs.existsSync(sitemapIndex), 'dist/sitemap-index.xml missing');
  assert.ok(fs.existsSync(sitemapChunk), 'dist/sitemap-0.xml missing');
  const sitemapXml = fs.readFileSync(sitemapChunk, 'utf8');
  assert.ok(!sitemapXml.includes('/preview/'), 'sitemap must never include /preview/');
  assert.ok(!sitemapXml.includes('/404'), 'sitemap must never include /404');
  assert.ok(sitemapXml.includes('<lastmod>'), 'sitemap must include accurate <lastmod> entries');
  assert.ok(sitemapXml.includes(`${expectedOrigin}/image-tools/image-compressor/`), 'sitemap missing live tool route');
  assert.ok(sitemapXml.includes(`${expectedOrigin}/guides/merge-split-and-clean-pdfs-in-browser/`), 'sitemap missing new PDF guide');
  assert.ok(sitemapXml.includes(`${expectedOrigin}/guides/json-formatting-base64-and-jwt-security/`), 'sitemap missing new Dev guide');

  const llmsPath = path.join(distDir, 'llms.txt');
  assert.ok(fs.existsSync(llmsPath), 'dist/llms.txt missing');
  const llmsText = fs.readFileSync(llmsPath, 'utf8');
  assert.ok(llmsText.includes(`${expectedOrigin}/image-tools/image-compressor/`), 'llms.txt missing tool routes');
  assert.ok(llmsText.includes(`${expectedOrigin}/guides/json-formatting-base64-and-jwt-security/`), 'llms.txt missing new guide route');

  console.log(
    `SEO audit PASSED: ${htmlFiles.length} pages checked, ${titles.size} unique titles, ${jsonLdCount} valid JSON-LD blocks, zero broken links, sitemap, robots.txt & llms.txt verified.`,
  );
}

run();
