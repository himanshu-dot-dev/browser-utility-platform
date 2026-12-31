import { useId, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import {
  asciiCodesToText,
  generateSecurePassword,
  textToAsciiCodes,
  textToUnicodeEscapes,
  unicodeEscapesToText,
} from '@/engine/devUtils';
import { NoticeBanner } from '../NoticeBanner';

export function DevGeneratorConverterWorkbench({
  mode,
}: {
  mode: 'uuid-password' | 'number-ascii';
}) {
  const uuidCountId = useId();
  const pwdLenId = useId();
  const asciiInputId = useId();

  // UUID & Password state
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuidNoHyphens, setUuidNoHyphens] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() =>
    Array.from({ length: 5 }, () => crypto.randomUUID()),
  );

  const [pwdLen, setPwdLen] = useState(18);
  const [pwdOpts, setPwdOpts] = useState({
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
  });
  const [password, setPassword] = useState(() =>
    generateSecurePassword({ length: 18, upper: true, lower: true, digits: true, symbols: true }),
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Number & ASCII state
  const [decStr, setDecStr] = useState('255');
  const [hexStr, setHexStr] = useState('FF');
  const [binStr, setBinStr] = useState('11111111');
  const [octStr, setOctStr] = useState('377');
  const [numError, setNumError] = useState<string | null>(null);

  const [charInput, setCharInput] = useState('Hello!');
  const [charDir, setCharDir] = useState<'to-codes' | 'from-ascii' | 'from-unicode'>('to-codes');

  async function copyVal(key: string, val: string) {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1500);
  }

  function regenerateUuids(count = uuidCount) {
    const safeCount = Math.max(1, Math.min(50, count));
    setUuids(Array.from({ length: safeCount }, () => crypto.randomUUID()));
  }

  function formatUuid(raw: string): string {
    let val = uuidNoHyphens ? raw.replace(/-/g, '') : raw;
    if (uuidUpper) val = val.toUpperCase();
    return val;
  }

  function regeneratePassword(nextLen = pwdLen, nextOpts = pwdOpts) {
    setPassword(generateSecurePassword({ length: nextLen, ...nextOpts }));
  }

  function updateAllBases(raw: string, radix: 2 | 8 | 10 | 16) {
    if (radix === 10) setDecStr(raw);
    if (radix === 16) setHexStr(raw);
    if (radix === 2) setBinStr(raw);
    if (radix === 8) setOctStr(raw);

    const cleaned = raw.trim().replace(/^0[bBoOxX]/, '');
    if (!cleaned) {
      setDecStr('');
      setHexStr('');
      setBinStr('');
      setOctStr('');
      setNumError(null);
      return;
    }

    const patterns: Record<number, RegExp> = {
      2: /^[01]+$/,
      8: /^[0-7]+$/,
      10: /^\d+$/,
      16: /^[0-9a-fA-F]+$/,
    };
    if (!patterns[radix].test(cleaned)) {
      setNumError(`Invalid base-${radix} integer.`);
      return;
    }

    setNumError(null);
    const prefix = radix === 16 ? '0x' : radix === 2 ? '0b' : radix === 8 ? '0o' : '';
    const big = BigInt(`${prefix}${cleaned}`);
    if (radix !== 10) setDecStr(big.toString(10));
    if (radix !== 16) setHexStr(big.toString(16).toUpperCase());
    if (radix !== 2) setBinStr(big.toString(2));
    if (radix !== 8) setOctStr(big.toString(8));
  }

  if (mode === 'uuid-password') {
    const formattedList = uuids.map(formatUuid).join('\n');
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-panel flex min-w-0 flex-col space-y-4 p-5">
          <div className="flex min-h-[36px] flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              UUID v4 Generator
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => regenerateUuids(uuidCount)}
                className="control-btn min-h-[36px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate</span>
              </button>
              <button
                type="button"
                onClick={() => void copyVal('uuids', formattedList)}
                className="control-btn min-h-[36px] bg-[var(--accent)] px-3 text-xs text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
              >
                {copiedKey === 'uuids' ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'uuids' ? 'Copied' : 'Copy All'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor={uuidCountId} className="text-xs font-medium text-[var(--text-secondary)]">
                Count
              </label>
              <input
                id={uuidCountId}
                type="number"
                min={1}
                max={50}
                value={uuidCount}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                  setUuidCount(n);
                  regenerateUuids(n);
                }}
                className="mono-data min-h-[36px] w-20 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={uuidUpper}
                onChange={(e) => setUuidUpper(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Uppercase</span>
            </label>

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={uuidNoHyphens}
                onChange={(e) => setUuidNoHyphens(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>No hyphens</span>
            </label>
          </div>

          <textarea
            aria-label="Generated UUIDs"
            readOnly
            rows={8}
            value={formattedList}
            className="mono-data block w-full flex-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
          />
        </div>

        <div className="surface-panel min-w-0 space-y-4 p-5">
          <div className="flex min-h-[36px] flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Strong Password Generator
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => regeneratePassword()}
                className="control-btn min-h-[36px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Password</span>
              </button>
              <button
                type="button"
                onClick={() => void copyVal('pwd', password)}
                className="control-btn min-h-[36px] bg-[var(--accent)] px-3 text-xs text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
              >
                {copiedKey === 'pwd' ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <p className="mono-data break-all text-base font-semibold text-[var(--text-primary)]">
              {password}
            </p>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
              <label htmlFor={pwdLenId}>Length</label>
              <span className="mono-data text-[var(--text-primary)]">{pwdLen} chars</span>
            </div>
            <input
              id={pwdLenId}
              type="range"
              min={8}
              max={64}
              value={pwdLen}
              onChange={(e) => {
                const len = Number(e.target.value);
                setPwdLen(len);
                regeneratePassword(len, pwdOpts);
              }}
              className="mt-2 h-2 w-full accent-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs text-[var(--text-secondary)]">
            {([
              ['upper', 'Uppercase (A-Z)'],
              ['lower', 'Lowercase (a-z)'],
              ['digits', 'Numbers (0-9)'],
              ['symbols', 'Symbols (!@#$...)'],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex min-h-[28px] cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={pwdOpts[key]}
                  onChange={(e) => {
                    const next = { ...pwdOpts, [key]: e.target.checked };
                    setPwdOpts(next);
                    regeneratePassword(pwdLen, next);
                  }}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  let asciiOut = '';
  let unicodeOut = '';
  let charError: string | null = null;
  try {
    if (charDir === 'to-codes') {
      asciiOut = textToAsciiCodes(charInput);
      unicodeOut = textToUnicodeEscapes(charInput);
    } else if (charDir === 'from-ascii') {
      asciiOut = asciiCodesToText(charInput);
    } else {
      unicodeOut = unicodeEscapesToText(charInput);
    }
  } catch (err) {
    charError = err instanceof Error ? err.message : 'Conversion error.';
  }

  return (
    <div className="space-y-6">
      <div className="surface-panel space-y-4 p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Number Base Converter (Live Sync)
        </h2>

        {numError && (
          <NoticeBanner tone="error" title="Invalid number">
            {numError}
          </NoticeBanner>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          {([
            ['Decimal (Base 10)', decStr, 10],
            ['Hexadecimal (Base 16)', hexStr, 16],
            ['Binary (Base 2)', binStr, 2],
            ['Octal (Base 8)', octStr, 8],
          ] as const).map(([label, val, radix]) => (
            <div key={radix} className="min-w-0">
              <div className="mb-1 flex min-h-[20px] items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
                <button
                  type="button"
                  disabled={!val}
                  onClick={() => void copyVal(`b-${radix}`, val)}
                  className="cursor-pointer text-xs font-semibold text-[var(--accent-text)] disabled:opacity-40"
                >
                  {copiedKey === `b-${radix}` ? 'Copied' : 'Copy'}
                </button>
              </div>
              <input
                aria-label={label}
                type="text"
                value={val}
                onChange={(e) => updateAllBases(e.target.value, radix)}
                className="mono-data min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="surface-panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Text ↔ ASCII &amp; Unicode Escapes
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['to-codes', 'Text → Codes'],
              ['from-ascii', 'ASCII Codes → Text'],
              ['from-unicode', 'Unicode \\uXXXX → Text'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setCharDir(val);
                  setCharInput(
                    val === 'to-codes' ? 'Hello!' : val === 'from-ascii' ? '72 101 108 108 111' : '\\u0048\\u0069',
                  );
                }}
                aria-pressed={charDir === val}
                className={`control-btn min-h-[36px] border px-3 text-xs ${
                  charDir === val
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={asciiInputId} className="sr-only">
            Character or code input
          </label>
          <input
            id={asciiInputId}
            type="text"
            value={charInput}
            onChange={(e) => setCharInput(e.target.value)}
            className="mono-data min-h-[42px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs text-[var(--text-primary)]"
          />
        </div>

        {charError && (
          <NoticeBanner tone="error" title="Input error">
            {charError}
          </NoticeBanner>
        )}

        <div className={`grid gap-3 ${charDir === 'to-codes' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
          {(charDir === 'to-codes' || charDir === 'from-ascii') && (
            <div className="min-w-0 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="mb-1 flex min-h-[20px] items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-muted)]">
                  {charDir === 'to-codes' ? 'ASCII / UTF Code Points' : 'Decoded Text'}
                </span>
                <button
                  type="button"
                  onClick={() => void copyVal('ascii-out', asciiOut)}
                  className="cursor-pointer font-semibold text-[var(--accent-text)]"
                >
                  {copiedKey === 'ascii-out' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mono-data break-all text-xs text-[var(--text-primary)]">{asciiOut}</p>
            </div>
          )}

          {(charDir === 'to-codes' || charDir === 'from-unicode') && (
            <div className="min-w-0 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="mb-1 flex min-h-[20px] items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-muted)]">
                  {charDir === 'to-codes' ? 'Unicode Escapes' : 'Decoded Text'}
                </span>
                <button
                  type="button"
                  onClick={() => void copyVal('uni-out', unicodeOut)}
                  className="cursor-pointer font-semibold text-[var(--accent-text)]"
                >
                  {copiedKey === 'uni-out' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mono-data break-all text-xs text-[var(--text-primary)]">{unicodeOut}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
