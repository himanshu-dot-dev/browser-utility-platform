import { useId, useState } from 'react';
import { formatByteSize } from './BatchQueue';

interface BeforeAfterDiffProps {
  originalUrl: string;
  originalName: string;
  originalBytes: number;
  outputUrl?: string;
  outputBytes?: number;
  outputDimensions?: { width: number; height: number };
}

export function BeforeAfterDiff({
  originalUrl,
  originalName,
  originalBytes,
  outputUrl,
  outputBytes,
  outputDimensions,
}: BeforeAfterDiffProps) {
  const sliderId = useId();
  const [splitPercent, setSplitPercent] = useState(50);

  return (
    <div className="surface-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs">
        <span className="truncate font-medium text-[var(--text-primary)]">{originalName}</span>
        <div className="mono-data flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
          <span>Before: {formatByteSize(originalBytes)}</span>
          {typeof outputBytes === 'number' && (
            <span className="text-[var(--text-primary)]">
              After: {formatByteSize(outputBytes)}
            </span>
          )}
          {outputDimensions && (
            <span>
              {outputDimensions.width}×{outputDimensions.height}px
            </span>
          )}
        </div>
      </div>

      <div
        className="relative flex min-h-[260px] items-center justify-center overflow-hidden bg-[var(--bg-stage)] p-4 sm:min-h-[340px]"
        style={{
          backgroundImage:
            'radial-gradient(var(--border-default) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      >
        {outputUrl ? (
          <div className="relative inline-block max-h-[380px] max-w-full select-none overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <img
              src={outputUrl}
              alt={`Processed ${originalName}`}
              className="block max-h-[380px] w-auto max-w-full object-contain"
            />
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={originalUrl}
                alt={`Original ${originalName}`}
                className="block h-full w-full object-contain"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-[var(--accent)]"
              style={{ left: `${splitPercent}%` }}
            />

            <span className="mono-data pointer-events-none absolute left-2 top-2 rounded bg-[var(--bg-canvas)]/90 px-1.5 py-0.5 text-[11px] text-[var(--text-primary)]">
              Original
            </span>
            <span className="mono-data pointer-events-none absolute right-2 top-2 rounded bg-[var(--bg-canvas)]/90 px-1.5 py-0.5 text-[11px] text-[var(--text-primary)]">
              Output
            </span>
          </div>
        ) : (
          <img
            src={originalUrl}
            alt={`Original ${originalName}`}
            className="max-h-[380px] w-auto max-w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] object-contain"
          />
        )}
      </div>

      {outputUrl && (
        <div className="flex items-center gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <label htmlFor={sliderId} className="shrink-0 text-xs font-medium text-[var(--text-secondary)]">
            Compare split
          </label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            value={splitPercent}
            onChange={(e) => setSplitPercent(Number(e.target.value))}
            className="h-2 w-full accent-[var(--accent)]"
          />
          <span className="mono-data w-10 text-right text-xs text-[var(--text-muted)]">
            {splitPercent}%
          </span>
        </div>
      )}
    </div>
  );
}
