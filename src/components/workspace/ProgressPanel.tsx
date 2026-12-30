import { X } from 'lucide-react';

interface ProgressPanelProps {
  label: string;
  completed: number;
  total: number;
  percentage: number;
  onCancel?: () => void;
  cancelling?: boolean;
}

export function ProgressPanel({
  label,
  completed,
  total,
  percentage,
  onCancel,
  cancelling = false,
}: ProgressPanelProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));

  return (
    <div className="surface-panel p-4" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">{label}</p>
          <p className="mono-data mt-0.5 text-xs text-[var(--text-secondary)]">
            {completed} / {total} complete ({clamped}%)
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={cancelling}
            className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{cancelling ? 'Cancelling...' : 'Cancel'}</span>
          </button>
        )}
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-label={label}
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
      >
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
