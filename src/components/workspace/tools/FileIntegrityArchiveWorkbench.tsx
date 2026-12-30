import { useId, useState } from 'react';
import { Archive, Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ArchiveEntryInput, ArchivePackResult } from '@/engine/types';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface HashedFileItem {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly sha256: string;
  readonly sha384: string;
  readonly sha1: string;
}

interface ExtractedZipItem {
  readonly name: string;
  readonly buffer: ArrayBuffer;
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function FileIntegrityArchiveWorkbench({ mode }: { mode: 'hash' | 'zip' }) {
  const verifyId = useId();
  const levelId = useId();

  // Hash state
  const [hashItems, setHashItems] = useState<HashedFileItem[]>([]);
  const [expectedHash, setExpectedHash] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ZIP state
  const [zipMode, setZipMode] = useState<'create' | 'extract'>('create');
  const [packFiles, setPackFiles] = useState<File[]>([]);
  const [packLevel, setPackLevel] = useState<1 | 6 | 9>(6);
  const [zipName, setZipName] = useState('');
  const [zipEntries, setZipEntries] = useState<ExtractedZipItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function copyHash(key: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1600);
  }

  async function handleHashFiles(files: File[]) {
    setError(null);
    setBusy(true);
    try {
      const next: HashedFileItem[] = [];
      for (const file of files) {
        const buf = await file.arrayBuffer();
        const [d256, d384, d1] = await Promise.all([
          crypto.subtle.digest('SHA-256', buf),
          crypto.subtle.digest('SHA-384', buf),
          crypto.subtle.digest('SHA-1', buf),
        ]);
        next.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          size: file.size,
          sha256: bufferToHex(d256),
          sha384: bufferToHex(d384),
          sha1: bufferToHex(d1),
        });
      }
      setHashItems(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to calculate file hash.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateZip() {
    if (packFiles.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const entries: ArchiveEntryInput[] = await Promise.all(
        packFiles.map(async (f) => ({
          name: f.name,
          data: await f.arrayBuffer(),
        })),
      );
      const packed = await processingManager.runJob<
        { entries: ArchiveEntryInput[]; level: 1 | 6 | 9 },
        ArchivePackResult
      >('archive', 'packZip', { entries, level: packLevel }, { transfer: entries.map((e) => e.data) });
      triggerBlobDownload(new Blob([packed.buffer], { type: 'application/zip' }), 'archive.zip');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ZIP archive.');
    } finally {
      setBusy(false);
    }
  }

  async function handleInspectZip(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const entries = await processingManager.runJob<
        { buffer: ArrayBuffer },
        ExtractedZipItem[]
      >('archive', 'unpackZip', { buffer: buf }, { transfer: [buf] });
      setZipName(file.name);
      setZipEntries(entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not inspect this ZIP archive.');
    } finally {
      setBusy(false);
    }
  }

  if (mode === 'hash') {
    const cleanedExpected = expectedHash.trim().toLowerCase();
    return (
      <div className="space-y-6">
        <FileDropzone
          accept="*/*"
          acceptedLabels={['Any File Type (PDF, ZIP, DMG, EXE, Images)']}
          maxRecommendedMB={250}
          disabled={busy}
          helperText="Compute SHA-256, SHA-384, and SHA-1 hashes locally using built-in browser cryptography."
          onFilesSelected={(f) => void handleHashFiles(f)}
        />

        {error && (
          <NoticeBanner tone="error" title="Hash error">
            {error}
          </NoticeBanner>
        )}

        {hashItems.length > 0 && (
          <div className="space-y-4">
            <div className="surface-panel p-4">
              <label htmlFor={verifyId} className="block text-xs font-semibold text-[var(--text-primary)]">
                Verify against expected checksum (optional)
              </label>
              <input
                id={verifyId}
                type="text"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Paste publisher SHA-256 / SHA-384 / SHA-1 string to compare..."
                className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
              />
            </div>

            {hashItems.map((item) => {
              const hashes = [
                { label: 'SHA-256', val: item.sha256 },
                { label: 'SHA-384', val: item.sha384 },
                { label: 'SHA-1', val: item.sha1 },
              ];
              const matched = cleanedExpected
                ? hashes.find((h) => h.val === cleanedExpected)?.label ?? null
                : null;

              return (
                <div key={item.id} className="surface-panel space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                      <p className="mono-data text-xs text-[var(--text-muted)]">
                        {formatByteSize(item.size)}
                      </p>
                    </div>
                    {cleanedExpected && (
                      <span
                        className="mono-data rounded-full px-3 py-1 text-xs font-semibold"
                        style={{
                          color: matched ? 'var(--success)' : 'var(--danger)',
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {matched ? `Match (${matched})` : 'No match'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {hashes.map((h) => (
                      <div
                        key={h.label}
                        className="flex flex-col justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <span className="mono-data text-[11.5px] font-bold text-[var(--text-muted)]">
                            {h.label}
                          </span>
                          <p className="mono-data mt-0.5 break-all text-xs text-[var(--text-primary)]">
                            {h.val}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyHash(`${item.id}-${h.label}`, h.val)}
                          className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                        >
                          {copiedKey === `${item.id}-${h.label}` ? (
                            <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedKey === `${item.id}-${h.label}` ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setZipMode('create');
            setError(null);
          }}
          aria-pressed={zipMode === 'create'}
          className={`control-btn border ${
            zipMode === 'create'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          Create ZIP Archive
        </button>
        <button
          type="button"
          onClick={() => {
            setZipMode('extract');
            setError(null);
          }}
          aria-pressed={zipMode === 'extract'}
          className={`control-btn border ${
            zipMode === 'extract'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          Inspect &amp; Extract ZIP
        </button>
      </div>

      {error && (
        <NoticeBanner tone="error" title="Archive error">
          {error}
        </NoticeBanner>
      )}

      {zipMode === 'create' ? (
        <div className="space-y-5">
          <FileDropzone
            accept="*/*"
            acceptedLabels={['Any Files']}
            maxRecommendedMB={150}
            disabled={busy}
            helperText="Drop files to package into a single compressed .zip archive locally."
            onFilesSelected={(files) => setPackFiles((prev) => [...prev, ...files])}
          />

          {packFiles.length > 0 && (
            <div className="surface-panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {packFiles.length} {packFiles.length === 1 ? 'file' : 'files'} queued
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={levelId} className="sr-only">
                    Compression level
                  </label>
                  <select
                    id={levelId}
                    value={packLevel}
                    onChange={(e) => setPackLevel(Number(e.target.value) as 1 | 6 | 9)}
                    className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value={1}>Fast compression</option>
                    <option value={6}>Balanced (Recommended)</option>
                    <option value={9}>Maximum compression</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setPackFiles([])}
                    className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleCreateZip()}
                    className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                    <span>{busy ? 'Packing...' : 'Download archive.zip'}</span>
                  </button>
                </div>
              </div>

              <ul className="divide-y divide-[var(--border-subtle)]">
                {packFiles.map((file, idx) => (
                  <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      <span className="truncate text-sm text-[var(--text-primary)]">{file.name}</span>
                      <span className="mono-data shrink-0 text-xs text-[var(--text-muted)]">
                        {formatByteSize(file.size)}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => setPackFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <FileDropzone
            accept=".zip,application/zip"
            multiple={false}
            acceptedLabels={['ZIP Archives (.zip)']}
            maxRecommendedMB={150}
            disabled={busy}
            helperText="Drop a .zip file to inspect its contents and download individual files safely."
            onFilesSelected={(f) => void handleInspectZip(f)}
          />

          {zipEntries.length > 0 && (
            <div className="surface-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {zipName} ({zipEntries.length} {zipEntries.length === 1 ? 'file' : 'files'})
                </p>
              </div>
              <ul className="divide-y divide-[var(--border-subtle)]">
                {zipEntries.map((entry) => (
                  <li key={entry.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--text-primary)]">{entry.name}</p>
                      <p className="mono-data text-xs text-[var(--text-muted)]">
                        {formatByteSize(entry.buffer.byteLength)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const baseName = entry.name.split('/').pop() || entry.name;
                        triggerBlobDownload(new Blob([entry.buffer]), baseName);
                      }}
                      className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Extract</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
