/**
 * Pure, dependency-free developer utility helpers running 100% locally in the browser.
 */

export function csvCellEscape(val: unknown, delimiter: string): string {
  const str = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
  if (str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delimiter)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function jsonToCsv(jsonInput: string, delimiter = ','): string {
  const parsed: unknown = JSON.parse(jsonInput);
  const rows: Array<Record<string, unknown>> = Array.isArray(parsed)
    ? parsed.map((item) => (item && typeof item === 'object' && !Array.isArray(item) ? (item as Record<string, unknown>) : { value: item }))
    : parsed && typeof parsed === 'object'
      ? [parsed as Record<string, unknown>]
      : [{ value: parsed }];

  if (rows.length === 0) return '';

  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  const lines = [headers.map((h) => csvCellEscape(h, delimiter)).join(delimiter)];
  for (const row of rows) {
    lines.push(headers.map((h) => csvCellEscape(row[h], delimiter)).join(delimiter));
  }
  return lines.join('\n');
}

export function parseCsvRows(csvInput: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvInput.length; i++) {
    const ch = csvInput[i];
    const next = csvInput[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

export function csvToJson(csvInput: string, delimiter = ','): string {
  const rows = parseCsvRows(csvInput.trim(), delimiter);
  if (rows.length === 0) return '[]';
  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map((h, idx) => h.trim() || `col_${idx + 1}`);

  const records = dataRows.map((cells) => {
    const obj: Record<string, string> = {};
    headers.forEach((key, idx) => {
      obj[key] = cells[idx] ?? '';
    });
    return obj;
  });
  return JSON.stringify(records, null, 2);
}

export function formatXmlString(xml: string, indentSize: 2 | 4 | 0 = 2): string {
  const normalized = xml.trim().replace(/>\s+</g, '><');
  if (!normalized) return '';
  if (indentSize === 0) return normalized;

  const padUnit = ' '.repeat(indentSize);
  const tokens = normalized.replace(/(>)(<)(\/*)/g, '$1\n$2$3').split('\n');
  let depth = 0;
  const out: string[] = [];

  for (const token of tokens) {
    const trimmed = token.trim();
    if (!trimmed) continue;

    if (/^<\/\w/.test(trimmed)) {
      depth = Math.max(0, depth - 1);
    }
    out.push(`${padUnit.repeat(depth)}${trimmed}`);
    if (
      /^<\w[^>]*[^/]?>$/.test(trimmed) &&
      !trimmed.includes('</') &&
      !/^<(?:!|\?)/.test(trimmed)
    ) {
      depth += 1;
    }
  }
  return out.join('\n');
}

export function utf8ToBase64(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

export function base64ToUtf8(b64: string): string {
  const cleaned = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
  const padded = cleaned.length % 4 === 0 ? cleaned : cleaned + '='.repeat(4 - (cleaned.length % 4));
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

const ENTITY_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const ENTITY_UNESCAPE_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': '\u00a0',
};

export function encodeHtmlEntities(input: string, encodeNonAscii = false): string {
  let out = input.replace(/[&<>"']/g, (ch) => ENTITY_ESCAPE_MAP[ch] ?? ch);
  if (encodeNonAscii) {
    out = out.replace(/[^\u0020-\u007e\r\n\t]/g, (ch) => `&#${ch.codePointAt(0)};`);
  }
  return out;
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {
    if (dec) {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : full;
    }
    if (hex) {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : full;
    }
    const key = `&${named};`;
    return ENTITY_UNESCAPE_MAP[key] ?? full;
  });
}

export interface DecodedJwt {
  readonly header: Record<string, unknown>;
  readonly payload: Record<string, unknown>;
  readonly signature: string;
  readonly issuedAtIso: string | null;
  readonly expiresAtIso: string | null;
  readonly isExpired: boolean | null;
}

export function decodeJwtToken(token: string): DecodedJwt {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('JWT must contain exactly 3 dot-separated parts (header.payload.signature).');
  }
  const header = JSON.parse(base64ToUtf8(parts[0])) as Record<string, unknown>;
  const payload = JSON.parse(base64ToUtf8(parts[1])) as Record<string, unknown>;
  const iat = typeof payload.iat === 'number' ? new Date(payload.iat * 1000).toISOString() : null;
  const expDate = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : null;

  return {
    header,
    payload,
    signature: parts[2],
    issuedAtIso: iat,
    expiresAtIso: expDate ? expDate.toISOString() : null,
    isExpired: expDate ? expDate.getTime() < Date.now() : null,
  };
}

export function generateSecurePassword(options: {
  readonly length: number;
  readonly upper: boolean;
  readonly lower: boolean;
  readonly digits: boolean;
  readonly symbols: boolean;
}): string {
  const pools: string[] = [];
  if (options.upper) pools.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
  if (options.lower) pools.push('abcdefghijkmnopqrstuvwxyz');
  if (options.digits) pools.push('23456789');
  if (options.symbols) pools.push('!@#$%^&*-_=+?');
  const charset = pools.join('') || 'abcdefghijkmnopqrstuvwxyz23456789';

  const maxByte = 256 - (256 % charset.length);
  const chars: string[] = [];
  const buf = new Uint8Array(16);

  while (chars.length < options.length) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length && chars.length < options.length; i++) {
      if (buf[i] < maxByte) {
        chars.push(charset[buf[i] % charset.length]);
      }
    }
  }
  return chars.join('');
}

export function textToAsciiCodes(text: string): string {
  return Array.from(text)
    .map((ch) => String(ch.codePointAt(0) ?? 0))
    .join(' ');
}

export function asciiCodesToText(codes: string): string {
  const tokens = codes.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) return '';
  return tokens
    .map((tok) => {
      if (!/^\d+$/.test(tok)) throw new Error(`Invalid code "${tok}". Enter space-separated numbers.`);
      const cp = Number.parseInt(tok, 10);
      if (cp < 0 || cp > 0x10ffff) throw new Error(`Code point ${cp} out of range.`);
      return String.fromCodePoint(cp);
    })
    .join('');
}

export function textToUnicodeEscapes(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      return cp <= 0xffff ? `\\u${cp.toString(16).padStart(4, '0')}` : `\\u{${cp.toString(16)}}`;
    })
    .join('');
}

export function unicodeEscapesToText(input: string): string {
  return input
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)));
}
