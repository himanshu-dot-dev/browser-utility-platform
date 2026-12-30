import { Archive, Download, Trash2 } from 'lucide-react';

export type QueueItemStatus = 'queued' | 'processing' | 'done' | 'error';

export interface BatchQueueItem {
  readonly id: string;
  readonly name: string;
  readonly inputBytes: number;
  readonly outputBytes?: number;
  readonly status: QueueItemStatus;
  readonly errorMessage?: string;
}

interface BatchQueueProps {
  items: readonly BatchQueueItem[];
  onDownloadItem?: (id: string) => void;
  onRemoveItem?: (id: string) => void;
  onDownloadAllZip?: () => void;
  onClearAll?: () => void;
  zipBusy?: boolean;
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatSavingsDelta(inputBytes: number, outputBytes: number): string {
  if (inputBytes <= 0) return '0%';
  const pct = ((outputBytes - inputBytes) / inputBytes) * 100;
  const rounded = Math.round(pct);
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

const STATUS_LABEL: Record<QueueItemStatus, string> = {
  queued: 'Queued',
  processing: 'Processing',
  done: 'Ready',
  error: 'Failed',
};

const STATUS_DOT: Record<QueueItemStatus, string> = {
  queued: 'bg-[var(--text-muted)]',
  processing: 'bg-[var(--accent)] animate-pulse',
  done: 'bg-[var(--success)]',
  error: 'bg-[var(--danger)]',
};

export function BatchQueue({
  items,
  onDownloadItem,
  onRemoveItem,
  onDownloadAllZip,
  onClearAll,
  zipBusy = false,
}: BatchQueueProps) {
  if (items.length === 0) return null;

  const readyCount = items.filter((item) => item.status === 'done').length;

  return (
    <div className="surface-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Output Queue</h3>
          <span className="mono-data text-xs text-[var(--text-muted)]">
            {readyCount}/{items.length} ready
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onDownloadAllZip && readyCount > 1 && (
            <button
              type="button"
              disabled={zipBusy}
              onClick={onDownloadAllZip}
              className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
              <span>{zipBusy ? 'Packing ZIP...' : 'Download All (ZIP)'}</span>
            </button>
          )}
          {onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <ul className="divide-y divide-[var(--border-subtle)]">
        {items.map((item) => {
          const hasOutput = typeof item.outputBytes === 'number';
          const delta = hasOutput
            ? formatSavingsDelta(item.inputBytes, item.outputBytes as number)
            : null;

          return (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-canvas)] sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[item.status]}`}
                    aria-hidden="true"
                  />
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {item.name}
                  </p>
                </div>
                <div className="mono-data mt-1 flex flex-wrap items-center gap-2 pl-4 text-xs text-[var(--text-secondary)]">
                  <span>{formatByteSize(item.inputBytes)}</span>
                  {hasOutput && (
                    <>
                      <span aria-hidden="true">→</span>
                      <span className="text-[var(--text-primary)]">
                        {formatByteSize(item.outputBytes as number)}
                      </span>
                      <span
                        className={
                          (item.outputBytes as number) <= item.inputBytes
                            ? 'text-[var(--success)]'
                            : 'text-[var(--warning)]'
                        }
                      >
                        ({delta})
                      </span>
                    </>
                  )}
                  <span className="text-[var(--text-muted)]">· {STATUS_LABEL[item.status]}</span>
                </div>
                {item.errorMessage && (
                  <p className="mt-1 pl-4 text-xs text-[var(--danger)]">{item.errorMessage}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.status === 'done' && onDownloadItem && (
                  <button
                    type="button"
                    onClick={() => onDownloadItem(item.id)}
                    aria-label={`Download ${item.name}`}
                    className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                )}
                {onRemoveItem && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
