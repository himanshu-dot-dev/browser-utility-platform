import { buildCanonicalUrl, siteConfig, type CategoryMeta } from '@/config/site.config';
import type { ToolDescriptor } from '@/registry/tools';

export interface BreadcrumbItem {
  readonly label: string;
  readonly href: string;
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.brandName,
    description: siteConfig.description,
    url: `${siteConfig.siteUrl}/`,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteConfig.siteUrl}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildCategoryCollectionJsonLd(
  category: CategoryMeta,
  tools: readonly ToolDescriptor[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.label,
    description: category.description,
    url: buildCanonicalUrl(`/${category.slug}/`),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: tools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: buildCanonicalUrl(`/${tool.category}/${tool.slug}/`),
      })),
    },
  };
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: buildCanonicalUrl(item.href),
    })),
  };
}

export function buildWebAppJsonLd(tool: ToolDescriptor): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.summary,
    url: buildCanonicalUrl(`/${tool.category}/${tool.slug}/`),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Modern Web Browser)',
    browserRequirements: 'Requires JavaScript and WebAssembly',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.brandName,
      url: siteConfig.siteUrl,
    },
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  pathname: string;
  publishedAt: Date;
  updatedAt?: Date;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    mainEntityOfPage: buildCanonicalUrl(params.pathname),
    datePublished: params.publishedAt.toISOString(),
    dateModified: (params.updatedAt ?? params.publishedAt).toISOString(),
    publisher: {
      '@type': 'Organization',
      name: siteConfig.brandName,
      url: siteConfig.siteUrl,
    },
  };
}
