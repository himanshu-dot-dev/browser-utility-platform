import { Fragment, useId, useMemo, useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import { decodeJwtToken } from '@/engine/devUtils';
import { NoticeBanner } from '../NoticeBanner';

export type DevInspectorMode = 'url' | 'jwt' | 'regex';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlRhYlRpbmtlciIsInJvbGUiOiJkZXZlbG9wZXIiLCJpYXQiOjE3OTg2MjAwMDAsImV4cCI6MTgzMDE1NjAwMH0.demo_signature_only';

export function DevInspectorWorkbench({ mode }: { mode: DevInspectorMode }) {
  const mainInputId = useId();
  const regexPatternId = useId();
  const regexTextId = useId();

  // URL state
  const [urlInput, setUrlInput] = useState(
    'https://example.com/search?category=image-tools&sort=fast&free=true#results',
  );
  const [urlRawText, setUrlRawText] = useState('https://example.com/search?q=hello world&tag=a+b');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // JWT state
  const [jwtInput, setJwtInput] = useState('');

  // Regex state
  const [pattern, setPattern] = useState('([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false, u: false });
  const [testText, setTestText] = useState(
    'Contact support@example.com or press@utility-domain.org for info.',
  );

  async function copyString(key: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1500);
  }

  // --- URL PARSER ---
  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(urlInput.trim());
      return {
        ok: true as const,
        url: u,
        params: Array.from(u.searchParams.entries()),
      };
    } catch {
      return { ok: false as const };
    }
  }, [urlInput]);

  function updateQueryParam(index: number, nextKey: string, nextVal: string) {
    if (!parsedUrl.ok) return;
    const entries = parsedUrl.params.map(([k, v], i) => (i === index ? [nextKey, nextVal] : [k, v]));
    const nextUrl = new URL(parsedUrl.url.toString());
    nextUrl.search = '';
    for (const [k, v] of entries) {
      if (k) nextUrl.searchParams.append(k, v);
    }
    setUrlInput(nextUrl.toString());
  }

  function removeQueryParam(index: number) {
    if (!parsedUrl.ok) return;
    const nextUrl = new URL(parsedUrl.url.toString());
    const kept = parsedUrl.params.filter((_, i) => i !== index);
    nextUrl.search = '';
    for (const [k, v] of kept) nextUrl.searchParams.append(k, v);
    setUrlInput(nextUrl.toString());
  }

  function addQueryParam() {
    if (!parsedUrl.ok) return;
    const nextUrl = new URL(parsedUrl.url.toString());
    nextUrl.searchParams.append('param', 'value');
    setUrlInput(nextUrl.toString());
  }

  // --- JWT DECODER ---
  const jwtResult = useMemo(() => {
    const cleaned = jwtInput.trim().replace(/^Bearer\s+/i, '');
    if (!cleaned) return null;
    try {
      return { ok: true as const, data: decodeJwtToken(cleaned) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Invalid JWT.' };
    }
  }, [jwtInput]);

  // --- REGEX TESTER ---
  const regexEval = useMemo(() => {
    if (!pattern) return { ok: true as const, matches: [], segments: [{ text: testText, hit: false }] };
    const flagStr = Object.entries(flags)
      .filter(([, on]) => on)
      .map(([k]) => k)
      .join('');
    try {
      const re = new RegExp(pattern, flagStr);
      const matches: Array<{ index: number; text: string; groups: string[] }> = [];
      const segments: Array<{ text: string; hit: boolean }> = [];

      if (flags.g) {
        let lastIndex = 0;
        let guard = 0;
        for (const m of testText.matchAll(re)) {
          if (++guard > 300) break;
          const idx = m.index ?? 0;
          if (idx > lastIndex) {
            segments.push({ text: testText.slice(lastIndex, idx), hit: false });
          }
          if (m[0].length > 0) {
            segments.push({ text: m[0], hit: true });
            lastIndex = idx + m[0].length;
          }
          matches.push({ index: idx, text: m[0], groups: m.slice(1).map((g) => g ?? '') });
        }
        if (lastIndex < testText.length) {
          segments.push({ text: testText.slice(lastIndex), hit: false });
        }
      } else {
        const m = re.exec(testText);
        if (m) {
          const idx = m.index;
          if (idx > 0) segments.push({ text: testText.slice(0, idx), hit: false });
          segments.push({ text: m[0], hit: true });
          if (idx + m[0].length < testText.length) {
            segments.push({ text: testText.slice(idx + m[0].length), hit: false });
          }
          matches.push({ index: idx, text: m[0], groups: m.slice(1).map((g) => g ?? '') });
        } else {
          segments.push({ text: testText, hit: false });
        }
      }

      return { ok: true as const, matches, segments };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Invalid regex.' };
    }
  }, [pattern, flags, testText]);

  if (mode === 'url') {
    let encodedVal = '';
    let decodedVal = '';
    try {
      encodedVal = encodeURIComponent(urlRawText);
    } catch {
      encodedVal = 'Invalid string';
    }
    try {
      decodedVal = decodeURIComponent(urlRawText);
    } catch {
      decodedVal = 'Malformed percent-encoding';
    }

    return (
      <div className="space-y-6">
        <div className="surface-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={mainInputId} className="text-xs font-semibold text-[var(--text-primary)]">
              Inspect &amp; Edit Full URL
            </label>
            <button
              type="button"
              onClick={() => void copyString('full-url', urlInput)}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              {copiedKey === 'full-url' ? (
                <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedKey === 'full-url' ? 'Copied URL' : 'Copy URL'}</span>
            </button>
          </div>

          <input
            id={mainInputId}
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            spellCheck={false}
            className="mono-data min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
          />

          {parsedUrl.ok ? (
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Protocol', parsedUrl.url.protocol],
                  ['Host', parsedUrl.url.host],
                  ['Path', parsedUrl.url.pathname],
                  ['Hash', parsedUrl.url.hash || '(none)'],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="min-w-0 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5"
                  >
                    <p className="text-xs font-semibold text-[var(--text-muted)]">{label}</p>
                    <p className="mono-data mt-0.5 truncate text-xs text-[var(--text-primary)]">
                      {val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Query Parameters ({parsedUrl.params.length})
                  </span>
                  <button
                    type="button"
                    onClick={addQueryParam}
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Param</span>
                  </button>
                </div>

                {parsedUrl.params.map(([k, v], idx) => (
                  <div key={`${idx}-${k}`} className="flex flex-wrap items-center gap-2">
                    <input
                      aria-label={`Query key ${idx + 1}`}
                      type="text"
                      value={k}
                      onChange={(e) => updateQueryParam(idx, e.target.value, v)}
                      className="mono-data min-h-[38px] min-w-[130px] flex-1 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--text-primary)]"
                    />
                    <input
                      aria-label={`Query value ${idx + 1}`}
                      type="text"
                      value={v}
                      onChange={(e) => updateQueryParam(idx, k, e.target.value)}
                      className="mono-data min-h-[38px] min-w-[130px] flex-1 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      aria-label={`Remove parameter ${k}`}
                      onClick={() => removeQueryParam(idx)}
                      className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <NoticeBanner tone="warning" title="Include scheme for full breakdown">
              Add <code className="mono-data">https://</code> to inspect host, path, and query rows.
            </NoticeBanner>
          )}
        </div>

        <div className="surface-panel space-y-3 p-5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            Quick URL Component Encode / Decode
          </p>
          <input
            aria-label="Text to URL encode or decode"
            type="text"
            value={urlRawText}
            onChange={(e) => setUrlRawText(e.target.value)}
            className="mono-data min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['url-enc', 'Encoded (encodeURIComponent)', encodedVal],
              ['url-dec', 'Decoded (decodeURIComponent)', decodedVal],
            ].map(([key, title, val]) => (
              <div
                key={key}
                className="min-w-0 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3"
              >
                <div className="mb-1 flex min-h-[24px] items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">{title}</span>
                  <button
                    type="button"
                    onClick={() => void copyString(key, val)}
                    className="cursor-pointer text-xs font-semibold text-[var(--accent-text)]"
                  >
                    {copiedKey === key ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="mono-data break-all text-xs text-[var(--text-primary)]">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'jwt') {
    return (
      <div className="space-y-5">
        <div className="surface-panel space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={mainInputId} className="text-xs font-semibold text-[var(--text-primary)]">
              Paste Encoded JWT
            </label>
            <button
              type="button"
              onClick={() => setJwtInput(SAMPLE_JWT)}
              className="control-btn min-h-[34px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
            >
              Load Sample JWT
            </button>
          </div>
          <textarea
            id={mainInputId}
            rows={4}
            value={jwtInput}
            onChange={(e) => setJwtInput(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            spellCheck={false}
            className="mono-data block w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]"
          />
          <p className="text-xs text-[var(--text-muted)]">
            Decoded strictly inside your browser tab memory. Cryptographic signatures are not verified without your signing key.
          </p>
        </div>

        {jwtResult && !jwtResult.ok && (
          <NoticeBanner tone="error" title="Invalid JWT format">
            {jwtResult.error}
          </NoticeBanner>
        )}

        {jwtResult && jwtResult.ok && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="surface-panel min-w-0 space-y-2.5 p-5">
              <div className="flex min-h-[28px] items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Header</h2>
                <button
                  type="button"
                  onClick={() =>
                    void copyString('jwt-head', JSON.stringify(jwtResult.data.header, null, 2))
                  }
                  className="cursor-pointer text-xs font-semibold text-[var(--accent-text)]"
                >
                  {copiedKey === 'jwt-head' ? 'Copied!' : 'Copy JSON'}
                </button>
              </div>
              <pre className="mono-data overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]">
                {JSON.stringify(jwtResult.data.header, null, 2)}
              </pre>
            </div>

            <div className="surface-panel min-w-0 space-y-2.5 p-5">
              <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Payload Claims</h2>
                <div className="flex items-center gap-3">
                  {jwtResult.data.isExpired !== null && (
                    <span
                      className="mono-data rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        color: jwtResult.data.isExpired ? 'var(--danger)' : 'var(--success)',
                      }}
                    >
                      {jwtResult.data.isExpired ? 'Expired' : 'Active expiry'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void copyString('jwt-pay', JSON.stringify(jwtResult.data.payload, null, 2))
                    }
                    className="cursor-pointer text-xs font-semibold text-[var(--accent-text)]"
                  >
                    {copiedKey === 'jwt-pay' ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>
              </div>
              <pre className="mono-data overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]">
                {JSON.stringify(jwtResult.data.payload, null, 2)}
              </pre>
              {(jwtResult.data.issuedAtIso || jwtResult.data.expiresAtIso) && (
                <div className="mono-data space-y-0.5 text-xs text-[var(--text-secondary)]">
                  {jwtResult.data.issuedAtIso && <p>Issued (iat): {jwtResult.data.issuedAtIso}</p>}
                  {jwtResult.data.expiresAtIso && <p>Expires (exp): {jwtResult.data.expiresAtIso}</p>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="surface-panel space-y-4 p-5">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-[240px] flex-1">
            <label htmlFor={regexPatternId} className="block text-xs font-semibold text-[var(--text-primary)]">
              Regular Expression Pattern
            </label>
            <input
              id={regexPatternId}
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--text-primary)]">
              Flags
            </span>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {(['g', 'i', 'm', 's', 'u'] as const).map((flag) => (
                <label
                  key={flag}
                  className="mono-data flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <input
                    type="checkbox"
                    checked={flags[flag]}
                    onChange={(e) => setFlags((prev) => ({ ...prev, [flag]: e.target.checked }))}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  <span>{flag}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {!regexEval.ok && (
          <NoticeBanner tone="error" title="Invalid Regex Pattern">
            <span className="mono-data text-xs">{regexEval.error}</span>
          </NoticeBanner>
        )}

        <div>
          <label htmlFor={regexTextId} className="block text-xs font-semibold text-[var(--text-primary)]">
            Test String
          </label>
          <textarea
            id={regexTextId}
            rows={5}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            spellCheck={false}
            className="mono-data mt-1.5 block w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
          />
        </div>
      </div>

      {regexEval.ok && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="surface-panel min-w-0 space-y-2.5 p-5 lg:col-span-7">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Highlighted Matches ({regexEval.matches.length})
            </h2>
            <div className="mono-data whitespace-pre-wrap break-words rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              {regexEval.segments.map((seg, i) =>
                seg.hit ? (
                  <mark
                    key={i}
                    className="rounded bg-[var(--accent-tint)] px-0.5 font-semibold text-[var(--accent-text)]"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <Fragment key={i}>{seg.text}</Fragment>
                ),
              )}
            </div>
          </div>

          <div className="surface-panel min-w-0 space-y-2.5 p-5 lg:col-span-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Match &amp; Group Details
            </h2>
            {regexEval.matches.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No matches found in the test string.</p>
            ) : (
              <ul className="max-h-[260px] divide-y divide-[var(--border-subtle)] overflow-y-auto text-xs">
                {regexEval.matches.map((m, i) => (
                  <li key={i} className="py-2 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-data font-semibold text-[var(--text-primary)]">
                        #{i + 1}: {m.text || '(empty)'}
                      </span>
                      <span className="mono-data text-[var(--text-muted)]">@{m.index}</span>
                    </div>
                    {m.groups.length > 0 && (
                      <p className="mono-data mt-1 text-xs text-[var(--text-secondary)]">
                        Groups: {m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(' · ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
