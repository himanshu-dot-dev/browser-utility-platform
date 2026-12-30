/**
 * Central site, brand, domain, and deployment configuration.
 *
 * IMPORTANT: "Utility Lab" is an internal codename only, not the final public brand.
 * Swap `brandName`, `shortName`, `tagline`, `contactEmail`, and `PUBLIC_SITE_URL`
 * here when the final .com brand and domain are selected.
 */

export interface CategoryMeta {
  readonly slug: 'image-tools' | 'privacy-tools' | 'pdf-tools' | 'developer-tools';
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly order: number;
}

const DEFAULT_PREVIEW_URL = 'https://browser-utility-platform.pages.dev';

function normalizeOrigin(rawUrl: string | undefined): string {
  const value = (rawUrl ?? '').trim() || DEFAULT_PREVIEW_URL;
  return value.replace(/\/+$/, '');
}

const resolvedSiteUrl = normalizeOrigin(
  (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SITE_URL) ||
    (typeof process !== 'undefined' ? process.env.PUBLIC_SITE_URL : undefined),
);

const forcePreviewNoindex =
  ((typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_PREVIEW_NOINDEX) ||
    (typeof process !== 'undefined' ? process.env.PUBLIC_PREVIEW_NOINDEX : undefined)) === 'true';

const isPagesDevPreview =
  resolvedSiteUrl.includes('.pages.dev') ||
  resolvedSiteUrl.includes('.workers.dev') ||
  resolvedSiteUrl.includes('localhost');

export const siteConfig = {
  brandName: 'Utility Lab',
  shortName: 'Utility Lab',
  tagline: 'Privacy-first browser file workshop. Zero uploads, zero sign-ups.',
  description:
    'Compress, resize, convert images, strip EXIF/GPS metadata, and organize PDFs directly inside your browser. All files stay on your device.',
  siteUrl: resolvedSiteUrl,
  isPreviewDeployment: forcePreviewNoindex || isPagesDevPreview,
  sitemapPath: '/sitemap-index.xml',
  get sitemapUrl(): string {
    return `${this.siteUrl}${this.sitemapPath}`;
  },
  contactEmail: null as string | null,
  analytics: {
    cloudflareBeaconToken:
      ((typeof import.meta !== 'undefined' &&
        import.meta.env?.PUBLIC_CF_WEB_ANALYTICS_TOKEN) ||
        (typeof process !== 'undefined' ? process.env.PUBLIC_CF_WEB_ANALYTICS_TOKEN : undefined) ||
        '').trim() || null,
  },
  categories: [
    {
      slug: 'image-tools',
      label: 'Image Tools',
      shortLabel: 'Images',
      description:
        'Batch compression, resizing, format conversion (JPG, PNG, WebP, AVIF), cropping, SVG to PNG, and Image to PDF.',
      order: 1,
    },
    {
      slug: 'privacy-tools',
      label: 'Privacy & Metadata',
      shortLabel: 'Privacy',
      description:
        'Inspect and strip hidden camera EXIF, GPS location coordinates, and PDF document metadata locally.',
      order: 2,
    },
    {
      slug: 'pdf-tools',
      label: 'PDF Tools',
      shortLabel: 'PDF',
      description:
        'Merge, split, reorder, rotate, delete pages, convert PDF to images, and protect or unlock PDFs locally.',
      order: 3,
    },
    {
      slug: 'developer-tools',
      label: 'Developer Tools',
      shortLabel: 'Dev Tools',
      description:
        'Format JSON and XML, convert JSON/CSV, inspect JWT tokens, test regex, encode Base64/URL/HTML, and generate UUIDs or passwords locally.',
      order: 4,
    },
  ] satisfies readonly CategoryMeta[],
  primaryNav: [
    { label: 'Image Tools', href: '/image-tools/' },
    { label: 'Privacy Tools', href: '/privacy-tools/' },
    { label: 'PDF Tools', href: '/pdf-tools/' },
    { label: 'Dev Tools', href: '/developer-tools/' },
    { label: 'Guides', href: '/guides/' },
  ] as const,
  trustNav: [
    { label: 'About', href: '/about/' },
    { label: 'Privacy Policy', href: '/privacy/' },
    { label: 'Terms', href: '/terms/' },
    { label: 'Contact', href: '/contact/' },
  ] as const,
} as const;

export function buildCanonicalUrl(pathname: string): string {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withTrailingSlash =
    cleanPath === '/' || cleanPath.endsWith('/') || cleanPath.includes('.')
      ? cleanPath
      : `${cleanPath}/`;
  return `${siteConfig.siteUrl}${withTrailingSlash}`;
}
