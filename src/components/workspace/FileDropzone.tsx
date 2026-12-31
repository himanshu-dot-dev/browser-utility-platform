import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Upload } from 'lucide-react';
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
    <div className="mx-auto max-w-[780px] space-y-3">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-[14px] border-[1.5px] border-dashed px-5 py-11 text-center transition-colors sm:px-6 sm:py-12 ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
            : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          aria-label={`Select ${multiple ? 'files' : 'a file'} (${acceptedLabels.join(', ')})`}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
        />

        <div className="mx-auto flex max-w-md flex-col items-center">
          <Upload
            className="h-7 w-7 text-[var(--accent-text)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />

          <p className="mt-3 text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Drop {multiple ? 'files' : 'a file'} here to process locally
          </p>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
            {helperText ?? 'Runs locally in your browser · Zero server uploads'}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="control-btn mt-5 rounded-[9px] bg-[var(--accent)] px-5 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            Select {multiple ? 'Files' : 'File'}
          </button>

          <p className="mono-data mt-4 text-xs text-[var(--text-muted)]">
            {acceptedLabels.join(' · ')} — up to {maxRecommendedMB} MB recommended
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
