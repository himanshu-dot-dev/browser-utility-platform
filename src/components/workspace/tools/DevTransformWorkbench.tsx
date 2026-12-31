import { useId, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import {
  base64ToUtf8,
  csvToJson,
  decodeHtmlEntities,
  encodeHtmlEntities,
  formatXmlString,
  jsonToCsv,
  utf8ToBase64,
} from '@/engine/devUtils';
import { NoticeBanner } from '../NoticeBanner';

export type DevTransformMode = 'json' | 'json-csv' | 'xml' | 'base64' | 'html-entity';

const SAMPLE_BY_MODE: Record<DevTransformMode, string> = {
  json: '{"project":"TabTinker","domain":"tabtinker.com","browserOnly":true,"categories":["image","privacy","pdf","dev"],"limits":{"maxMB":30}}',
  'json-csv': '[{"name":"Image Compressor","category":"image-tools","offline":true},{"name":"PDF Merger","category":"pdf-tools","offline":true}]',
  xml: '<tools><tool id="1" category="image"><name>Image Compressor</name><local>true</local></tool></tools>',
  base64: 'Hello from TabTinker — 100% browser processing!',
  'html-entity': '<a href="https://example.com/?q=1&b=2">Click "Here"</a>',
};

export function DevTransformWorkbench({ mode }: { mode: DevTransformMode }) {
  const inputId = useId();
  const outputId = useId();

  const [input, setInput] = useState('');
  const [jsonAction, setJsonAction] = useState<'format2' | 'format4' | 'minify' | 'escape' | 'unescape'>('format2');
  const [csvDirection, setCsvDirection] = useState<'json-to-csv' | 'csv-to-json'>('json-to-csv');
  const [csvDelimiter, setCsvDelimiter] = useState<',' | ';' | '\t'>(',');
  const [xmlAction, setXmlAction] = useState<'format2' | 'format4' | 'minify'>('format2');
  const [b64Direction, setB64Direction] = useState<'encode' | 'decode'>('encode');
  const [b64UrlSafe, setB64UrlSafe] = useState(false);
  const [htmlDirection, setHtmlDirection] = useState<'escape' | 'unescape'>('escape');
  const [htmlNonAscii, setHtmlNonAscii] = useState(false);
  const [copied, setCopied] = useState(false);

  const computed = useMemo<{ output: string; error: string | null }>(() => {
    const trimmed = input.trim();
    if (!trimmed && mode !== 'base64' && mode !== 'html-entity') {
      return { output: '', error: null };
    }
    if (!input) return { output: '', error: null };

    try {
      switch (mode) {
        case 'json': {
          if (jsonAction === 'escape') {
            return { output: JSON.stringify(input), error: null };
          }
          if (jsonAction === 'unescape') {
            const raw = trimmed.startsWith('"') ? trimmed : `"${trimmed}"`;
            const unescaped = JSON.parse(raw);
            return {
              output: typeof unescaped === 'string' ? unescaped : JSON.stringify(unescaped, null, 2),
              error: null,
            };
          }
          const parsed = JSON.parse(trimmed);
          const spaces = jsonAction === 'format2' ? 2 : jsonAction === 'format4' ? 4 : undefined;
          return { output: JSON.stringify(parsed, null, spaces), error: null };
        }
        case 'json-csv': {
          return {
            output:
              csvDirection === 'json-to-csv'
                ? jsonToCsv(trimmed, csvDelimiter)
                : csvToJson(input, csvDelimiter),
            error: null,
          };
        }
        case 'xml': {
          if (typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(trimmed, 'application/xml');
            const errNode = doc.querySelector('parsererror');
            if (errNode) {
              const msg = errNode.textContent?.split('\n')[0]?.trim() || 'Invalid XML syntax.';
              return { output: '', error: msg };
            }
          }
          const indent = xmlAction === 'format2' ? 2 : xmlAction === 'format4' ? 4 : 0;
          return { output: formatXmlString(trimmed, indent), error: null };
        }
        case 'base64': {
          return {
            output:
              b64Direction === 'encode'
                ? utf8ToBase64(input, b64UrlSafe)
                : base64ToUtf8(trimmed),
            error: null,
          };
        }
        case 'html-entity': {
          return {
            output:
              htmlDirection === 'escape'
                ? encodeHtmlEntities(input, htmlNonAscii)
                : decodeHtmlEntities(input),
            error: null,
          };
        }
      }
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Invalid input format.',
      };
    }
  }, [
    input,
    mode,
    jsonAction,
    csvDirection,
    csvDelimiter,
    xmlAction,
    b64Direction,
    b64UrlSafe,
    htmlDirection,
    htmlNonAscii,
  ]);

  const downloadMeta = (() => {
    if (mode === 'json') return { name: 'formatted.json', mime: 'application/json' };
    if (mode === 'json-csv') {
      return csvDirection === 'json-to-csv'
        ? { name: 'converted.csv', mime: 'text/csv' }
        : { name: 'converted.json', mime: 'application/json' };
    }
    if (mode === 'xml') return { name: 'formatted.xml', mime: 'application/xml' };
    return { name: 'output.txt', mime: 'text/plain;charset=utf-8' };
  })();

  return (
    <div className="surface-panel space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'json' &&
            ([
              ['format2', 'Beautify (2sp)'],
              ['format4', 'Beautify (4sp)'],
              ['minify', 'Minify'],
              ['escape', 'Escape'],
              ['unescape', 'Unescape'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setJsonAction(val)}
                aria-pressed={jsonAction === val}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  jsonAction === val
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}

          {mode === 'json-csv' && (
            <>
              <button
                type="button"
                onClick={() => setCsvDirection('json-to-csv')}
                aria-pressed={csvDirection === 'json-to-csv'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  csvDirection === 'json-to-csv'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                JSON → CSV
              </button>
              <button
                type="button"
                onClick={() => setCsvDirection('csv-to-json')}
                aria-pressed={csvDirection === 'csv-to-json'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  csvDirection === 'csv-to-json'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                CSV → JSON
              </button>
              <select
                aria-label="CSV delimiter"
                value={csvDelimiter}
                onChange={(e) => setCsvDelimiter(e.target.value as ',' | ';' | '\t')}
                className="min-h-[38px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value={'\t'}>Tab</option>
              </select>
            </>
          )}

          {mode === 'xml' &&
            ([
              ['format2', 'Indent (2sp)'],
              ['format4', 'Indent (4sp)'],
              ['minify', 'Minify'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setXmlAction(val)}
                aria-pressed={xmlAction === val}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  xmlAction === val
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}

          {mode === 'base64' && (
            <>
              <button
                type="button"
                onClick={() => setB64Direction('encode')}
                aria-pressed={b64Direction === 'encode'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  b64Direction === 'encode'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                Encode → Base64
              </button>
              <button
                type="button"
                onClick={() => setB64Direction('decode')}
                aria-pressed={b64Direction === 'decode'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  b64Direction === 'decode'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                Decode ← Base64
              </button>
              {b64Direction === 'encode' && (
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={b64UrlSafe}
                    onChange={(e) => setB64UrlSafe(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>URL-safe (- / _)</span>
                </label>
              )}
            </>
          )}

          {mode === 'html-entity' && (
            <>
              <button
                type="button"
                onClick={() => setHtmlDirection('escape')}
                aria-pressed={htmlDirection === 'escape'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  htmlDirection === 'escape'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                Escape HTML
              </button>
              <button
                type="button"
                onClick={() => setHtmlDirection('unescape')}
                aria-pressed={htmlDirection === 'unescape'}
                className={`control-btn min-h-[38px] border px-3 text-xs ${
                  htmlDirection === 'unescape'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                Unescape HTML
              </button>
              {htmlDirection === 'escape' && (
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={htmlNonAscii}
                    onChange={(e) => setHtmlNonAscii(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Encode non-ASCII</span>
                </label>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_BY_MODE[mode])}
            className="control-btn min-h-[38px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="control-btn min-h-[38px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {computed.error && (
        <NoticeBanner tone="error" title="Syntax / Parse Error">
          <span className="mono-data text-xs">{computed.error}</span>
        </NoticeBanner>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col">
          <div className="mb-2 flex min-h-[30px] items-center justify-between gap-2">
            <label htmlFor={inputId} className="text-xs font-semibold text-[var(--text-primary)]">
              Input
            </label>
            <span className="mono-data text-xs text-[var(--text-muted)]">
              {input.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id={inputId}
            rows={13}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text or code here..."
            spellCheck={false}
            className="mono-data block min-h-[260px] w-full flex-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
          />
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="mb-2 flex min-h-[30px] items-center justify-between gap-2">
            <label htmlFor={outputId} className="text-xs font-semibold text-[var(--text-primary)]">
              Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!computed.output}
                onClick={async () => {
                  await navigator.clipboard.writeText(computed.output);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-[5px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                disabled={!computed.output}
                onClick={() =>
                  triggerBlobDownload(
                    new Blob([computed.output], { type: downloadMeta.mime }),
                    downloadMeta.name,
                  )
                }
                className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-[5px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
            </div>
          </div>
          <textarea
            id={outputId}
            readOnly
            rows={13}
            value={computed.output}
            placeholder="Formatted output appears here..."
            spellCheck={false}
            className="mono-data block min-h-[260px] w-full flex-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
          />
        </div>
      </div>
    </div>
  );
}
