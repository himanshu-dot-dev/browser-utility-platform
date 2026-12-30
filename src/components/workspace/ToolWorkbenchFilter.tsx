import { useEffect, useMemo, useState } from 'react';
import type { CategoryMeta } from '@/config/site.config';
import type { ToolDescriptor } from '@/registry/tools';
import { getCategoryTone, POPULAR_TOOL_IDS, ToolBadgeIcon } from './toolVisuals';

interface ToolWorkbenchFilterProps {
  categories: readonly CategoryMeta[];
  tools: readonly ToolDescriptor[];
}

type FilterTab = 'all' | 'popular' | CategoryMeta['slug'];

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

    const handleFilterCat = (event: Event) => {
      const detail = (event as CustomEvent<{ category?: FilterTab }>).detail;
      if (detail?.category) {
        setSelectedTab(detail.category);
      }
    };

    window.addEventListener('ul-tool-search', handleSearch);
    window.addEventListener('ul-tool-category', handleFilterCat);
    return () => {
      window.removeEventListener('ul-tool-search', handleSearch);
      window.removeEventListener('ul-tool-category', handleFilterCat);
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      if (selectedTab === 'popular' && !POPULAR_TOOL_IDS.has(tool.id)) return false;
      if (
        selectedTab !== 'all' &&
        selectedTab !== 'popular' &&
        tool.category !== selectedTab
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const catLabel = getCategoryTone(tool.category).label.toLowerCase();
      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.summary.toLowerCase().includes(normalizedQuery) ||
        catLabel.includes(normalizedQuery) ||
        tool.formats.some((fmt) => fmt.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [tools, selectedTab, normalizedQuery]);

  const countByCategory = useMemo(() => {
    const map = new Map<CategoryMeta['slug'], number>();
    for (const t of tools) {
      map.set(t.category, (map.get(t.category) ?? 0) + 1);
    }
    return map;
  }, [tools]);

  function resetFilters() {
    setQuery('');
    setSelectedTab('all');
    window.dispatchEvent(new CustomEvent('ul-tool-search-sync', { detail: { query: '' } }));
  }

  return (
    <div>
      <div className="mx-auto mb-6 max-w-2xl text-center">
        <h2 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-[34px]">
          Our Most Popular Tools
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-[15px]">
          Pick a utility below — everything runs inside your browser with no catch or sign-up.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter tools by category"
        className="mb-7 flex flex-wrap justify-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedTab('all')}
          aria-pressed={selectedTab === 'all'}
          className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-4 text-xs font-bold transition-colors sm:text-[13px] ${
            selectedTab === 'all'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
          }`}
        >
          All Tools ({tools.length})
        </button>

        <button
          type="button"
          onClick={() => setSelectedTab('popular')}
          aria-pressed={selectedTab === 'popular'}
          className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-4 text-xs font-bold transition-colors sm:text-[13px] ${
            selectedTab === 'popular'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
          }`}
        >
          Most Popular ({POPULAR_TOOL_IDS.size})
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
              className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-4 text-xs font-bold transition-colors sm:text-[13px] ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label} ({total})
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span className="mono-data">
          Showing {filteredTools.length} tool{filteredTools.length === 1 ? '' : 's'}
        </span>
        <span>Client-side Web Worker execution</span>
      </div>

      {filteredTools.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-9 text-center">
          <p className="text-sm font-bold text-[var(--text-primary)]">
            No matching tools found for "{query}".
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 text-xs font-bold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
          >
            Show All {tools.length} Tools
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool) => {
            const tone = getCategoryTone(tool.category);
            return (
              <a
                key={tool.id}
                href={`/${tool.category}/${tool.slug}/`}
                className="utility-tool-card group"
              >
                <div className="flex items-center gap-3">
                  <ToolBadgeIcon toolId={tool.id} category={tool.category} />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                      {tool.name}
                    </h3>
                    <span
                      className="mt-0.5 inline-block text-[11.5px] font-bold"
                      style={{ color: tone.fgVar }}
                    >
                      {tone.label}
                    </span>
                  </div>
                </div>

                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {tool.summary}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-[11px] text-[var(--text-muted)]">
                  <span className="mono-data truncate">{tool.formats.join(' · ')}</span>
                  <span className="shrink-0 font-semibold group-hover:text-[var(--accent-text)]">
                    Open →
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}

      {(selectedTab !== 'all' || normalizedQuery.length > 0) && filteredTools.length > 0 && (
        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[42px] cursor-pointer items-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-7 text-[13.5px] font-bold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
          >
            All Tools
          </button>
        </div>
      )}
    </div>
  );
}
