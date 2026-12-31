import { useEffect, useMemo, useState } from 'react';
import type { CategoryMeta } from '@/config/site.config';
import type { ToolDescriptor } from '@/registry/tools';
import { ToolBadgeIcon } from './toolVisuals';

interface ToolWorkbenchFilterProps {
  categories: readonly CategoryMeta[];
  tools: readonly ToolDescriptor[];
}

type FilterTab = 'all' | CategoryMeta['slug'];

export function ToolWorkbenchFilter({ categories, tools }: ToolWorkbenchFilterProps) {
  const [query, setQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<FilterTab>('all');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    if (qParam) setQuery(qParam);

    const handleSearch = (event: Event) => {
      const detail = (event as CustomEvent<{ query?: string }>).detail;
      if (typeof detail?.query === 'string') {
        setQuery(detail.query);
      }
    };

    window.addEventListener('ul-tool-search', handleSearch);
    return () => window.removeEventListener('ul-tool-search', handleSearch);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      if (selectedTab !== 'all' && tool.category !== selectedTab) return false;
      if (!normalizedQuery) return true;
      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.summary.toLowerCase().includes(normalizedQuery) ||
        tool.formats.some((fmt) => fmt.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [tools, selectedTab, normalizedQuery]);

  const liveCount = useMemo(() => tools.filter((t) => t.status === 'live').length, [tools]);

  const countByCategory = useMemo(() => {
    const map = new Map<CategoryMeta['slug'], number>();
    for (const t of tools) {
      if (t.status === 'live') {
        map.set(t.category, (map.get(t.category) ?? 0) + 1);
      }
    }
    return map;
  }, [tools]);

  const visibleGroups = useMemo(() => {
    return categories
      .filter((cat) => selectedTab === 'all' || selectedTab === cat.slug)
      .map((cat) => ({
        category: cat,
        items: filteredTools.filter((t) => t.category === cat.slug),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, filteredTools, selectedTab]);

  function resetFilters() {
    setQuery('');
    setSelectedTab('all');
    window.dispatchEvent(new CustomEvent('ul-tool-search-sync', { detail: { query: '' } }));
  }

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div role="group" aria-label="Filter tool categories" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTab('all')}
            aria-pressed={selectedTab === 'all'}
            className={`min-h-[38px] cursor-pointer rounded-lg border px-3.5 text-[13px] font-semibold transition-colors ${
              selectedTab === 'all'
                ? 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Tools ({liveCount})
          </button>

          {categories.map((cat) => {
            const active = selectedTab === cat.slug;
            const total = countByCategory.get(cat.slug) ?? 0;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedTab(cat.slug)}
                aria-pressed={active}
                className={`min-h-[38px] cursor-pointer rounded-lg border px-3.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    : 'border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.shortLabel} ({total})
              </button>
            );
          })}
        </div>

        <span className="mono-data text-xs text-[var(--text-muted)]">
          Showing {filteredTools.length} browser utilit{filteredTools.length === 1 ? 'y' : 'ies'}
        </span>
      </div>

      {visibleGroups.length === 0 ? (
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No tools matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="control-btn mt-3 border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-text)] hover:border-[var(--accent)]"
          >
            Show All {liveCount} Live Tools
          </button>
        </div>
      ) : (
        <div className="space-y-9">
          {visibleGroups.map(({ category, items }) => (
            <section key={category.slug} aria-labelledby={`cat-${category.slug}`}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2
                  id={`cat-${category.slug}`}
                  className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]"
                >
                  {category.label} ({items.length})
                </h2>
                <a
                  href={`/${category.slug}/`}
                  className="text-[12.5px] font-semibold text-[var(--accent-text)] no-underline hover:underline"
                >
                  View hub →
                </a>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((tool) =>
                  tool.status === 'live' ? (
                    <a
                      key={tool.id}
                      href={`/${tool.category}/${tool.slug}/`}
                      className="tool-row-card group"
                    >
                      <ToolBadgeIcon toolId={tool.id} category={tool.category} />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                          {tool.name}
                        </h3>
                        <p className="mt-1 text-[12.5px] leading-snug text-[var(--text-secondary)]">
                          {tool.summary}
                        </p>
                      </div>
                    </a>
                  ) : (
                    <div
                      key={tool.id}
                      className="tool-row-card opacity-75"
                      aria-label={`${tool.name} — Coming soon`}
                    >
                      <ToolBadgeIcon toolId={tool.id} category={tool.category} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[var(--text-secondary)]">
                            {tool.name}
                          </h3>
                          <span className="mono-data rounded-full border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                            Coming Soon
                          </span>
                        </div>
                        <p className="mt-1 text-[12.5px] leading-snug text-[var(--text-muted)]">
                          {tool.summary}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
