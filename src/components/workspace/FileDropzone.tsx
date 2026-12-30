import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { NoticeBanner } from './NoticeBanner';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxRecommendedMB?: number;
  acceptedLabels: readonly string[];
  helperText?: string;
  disabled?: boolean;
  onFilesSelected: (files: File[]) => void;
}

export function FileDropzone({
  accept,
  multiple = true,
  maxRecommendedMB = 30,
  acceptedLabels,
  helperText,
  disabled = false,
  onFilesSelected,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [oversizedNote, setOversizedNote] = useState<string | null>(null);

  function handleIncomingFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const oversized = files.filter((f) => f.size > maxRecommendedMB * 1024 * 1024);

    if (oversized.length > 0) {
      setOversizedNote(
        `${oversized.length} file(s) exceed the ${maxRecommendedMB} MB browser-recommended guideline. Processing continues locally, though large files may take longer on mobile devices.`,
      );
    } else {
      setOversizedNote(null);
    }

    onFilesSelected(files);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleIncomingFiles(event.target.files);
    event.target.value = '';
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleIncomingFiles(event.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-[var(--radius-md)] border border-dashed p-6 text-center transition-colors sm:p-8 ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
            : 'border-[var(--border-default)] bg-[var(--bg-surface)]'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
        />

        <div className="mx-auto flex max-w-md flex-col items-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-text)]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
            Drop {multiple ? 'files' : 'a file'} here to process locally
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {helperText ?? 'Runs inside your browser using Web Workers. Zero server uploads.'}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="control-btn mt-4 bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            Select {multiple ? 'Files' : 'File'}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            {acceptedLabels.map((fmt) => (
              <span
                key={fmt}
                className="mono-data rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
              >
                {fmt}
              </span>
            ))}
          </div>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
            <span>Stays on your device (guideline: up to {maxRecommendedMB} MB per file)</span>
          </p>
        </div>
      </div>

      {oversizedNote && (
        <NoticeBanner tone="warning" title="Large file notice">
          {oversizedNote}
        </NoticeBanner>
      )}
    </div>
  );
}
