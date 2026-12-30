import { useId, useMemo, useState } from 'react';
import { ArrowRight, FileText, Image as ImageIcon, Search, Shield, X } from 'lucide-react';
import type { CategoryMeta } from '@/config/site.config';
import type { ToolDescriptor } from '@/registry/tools';

interface ToolWorkbenchFilterProps {
  categories: readonly CategoryMeta[];
  tools: readonly ToolDescriptor[];
}

function CategoryGlyph({ slug }: { slug: CategoryMeta['slug'] }) {
  const cls = 'h-4 w-4 shrink-0 text-[var(--accent-text)]';
  switch (slug) {
    case 'image-tools':
      return <ImageIcon className={cls} aria-hidden="true" />;
    case 'privacy-tools':
      return <Shield className={cls} aria-hidden="true" />;
    default:
      return <FileText className={cls} aria-hidden="true" />;
  }
}

export function ToolWorkbenchFilter({ categories, tools }: ToolWorkbenchFilterProps) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryMeta['slug'] | 'all'>('all');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      if (selectedCategory !== 'all' && tool.category !== selectedCategory) return false;
      if (!normalizedQuery) return true;
      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.summary.toLowerCase().includes(normalizedQuery) ||
        tool.formats.some((fmt) => fmt.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [tools, selectedCategory, normalizedQuery]);

  const grouped = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        tools: filteredTools.filter((t) => t.category === cat.slug),
      }))
      .filter((group) => group.tools.length > 0);
  }, [categories, filteredTools]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <label htmlFor={searchId} className="sr-only">
            Filter tools by name or file format
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by tool or format (e.g. WebP, GPS, PDF)..."
            className="min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`control-btn border ${
              selectedCategory === 'all'
                ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All ({tools.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={active}
                className={`control-btn border ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="surface-well p-6 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No matching tools found for "{query}".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
            className="control-btn mt-3 border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ category, tools: categoryTools }) => (
            <section key={category.slug} aria-labelledby={`cat-${category.slug}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
                <div className="flex items-center gap-2">
                  <CategoryGlyph slug={category.slug} />
                  <h2
                    id={`cat-${category.slug}`}
                    className="text-lg font-semibold tracking-tight text-[var(--text-primary)]"
                  >
                    {category.label}
                  </h2>
                </div>
                <a
                  href={`/${category.slug}/`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] no-underline hover:underline"
                >
                  <span>Open {category.shortLabel} hub</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {categoryTools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-canvas)] sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {tool.status === 'live' ? (
                          <a
                            href={`/${tool.category}/${tool.slug}/`}
                            className="text-sm font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-text)] hover:underline"
                          >
                            {tool.name}
                          </a>
                        ) : (
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {tool.name}
                          </span>
                        )}
                        {tool.status === 'planned' && (
                          <span className="mono-data rounded-[var(--radius-sm)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
                            In build (M5)
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{tool.summary}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      {tool.formats.map((fmt) => (
                        <span
                          key={fmt}
                          className="mono-data rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
