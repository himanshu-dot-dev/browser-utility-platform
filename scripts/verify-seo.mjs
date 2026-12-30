import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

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

function extractTag(html, regex) {
  const match = html.match(regex);
  return match ? match[1].trim() : '';
}

function run() {
  assert.ok(fs.existsSync(distDir), 'dist/ directory must exist. Run npm run build first.');

  const htmlFiles = walkHtml(distDir);
  assert.ok(htmlFiles.length >= 27, `Expected >= 27 HTML pages, got ${htmlFiles.length}`);

  const titles = new Map();
  const descriptions = new Map();
  let jsonLdCount = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');

    // 1. Unique title & meta description
    const title = extractTag(html, /<title>([^<]+)<\/title>/i);
    assert.ok(title.length >= 10, `${rel}: <title> too short or missing`);
    assert.ok(!titles.has(title), `${rel}: duplicate <title> "${title}" (also in ${titles.get(title)})`);
    titles.set(title, rel);

    const desc = extractTag(html, /<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(desc.length >= 30, `${rel}: meta description too short or missing`);
    assert.ok(
      !descriptions.has(desc),
      `${rel}: duplicate meta description (also in ${descriptions.get(desc)})`,
    );
    descriptions.set(desc, rel);

    // 2. Canonical URL & OG / Twitter tags
    const canonical = extractTag(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert.ok(canonical.startsWith('https://') && canonical.endsWith('/'), `${rel}: bad canonical "${canonical}"`);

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

    // 4. Sequential single H1 check
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    assert.equal(h1Count, 1, `${rel}: expected exactly 1 <h1>, found ${h1Count}`);
  }

  // 5. Verify sitemap and robots.txt
  const robotsPath = path.join(distDir, 'robots.txt');
  assert.ok(fs.existsSync(robotsPath), 'dist/robots.txt missing');
  const robotsText = fs.readFileSync(robotsPath, 'utf8');
  assert.ok(robotsText.includes('User-agent: *'), 'robots.txt missing User-agent directive');

  const sitemapIndex = path.join(distDir, 'sitemap-index.xml');
  const sitemapChunk = path.join(distDir, 'sitemap-0.xml');
  assert.ok(fs.existsSync(sitemapIndex), 'dist/sitemap-index.xml missing');
  assert.ok(fs.existsSync(sitemapChunk), 'dist/sitemap-0.xml missing');
  const sitemapXml = fs.readFileSync(sitemapChunk, 'utf8');
  assert.ok(!sitemapXml.includes('/preview/'), 'sitemap must never include /preview/');
  assert.ok(sitemapXml.includes('/image-tools/image-compressor/'), 'sitemap missing live tool route');
  assert.ok(sitemapXml.includes('/guides/jpeg-vs-webp-vs-avif/'), 'sitemap missing guide route');

  const llmsPath = path.join(distDir, 'llms.txt');
  assert.ok(fs.existsSync(llmsPath), 'dist/llms.txt missing');
  const llmsText = fs.readFileSync(llmsPath, 'utf8');
  assert.ok(llmsText.includes('/image-tools/image-compressor/'), 'llms.txt missing tool routes');

  console.log(
    `SEO audit PASSED: ${htmlFiles.length} pages checked, ${titles.size} unique titles, ${jsonLdCount} valid JSON-LD blocks, sitemap, robots.txt & llms.txt verified.`,
  );
}

run();
