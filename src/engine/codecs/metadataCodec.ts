import { PDFDocument } from '@cantoo/pdf-lib';
import exifr from 'exifr';
import type { MetadataCleanResult, MetadataField, MetadataInspectResult } from '../types';

const SENSITIVE_KEYS = new Set([
  'latitude',
  'longitude',
  'GPSLatitude',
  'GPSLongitude',
  'GPSAltitude',
  'GPSTimeStamp',
  'GPSDateStamp',
  'Make',
  'Model',
  'LensMake',
  'LensModel',
  'SerialNumber',
  'BodySerialNumber',
  'LensSerialNumber',
  'Software',
  'HostComputer',
  'DateTimeOriginal',
  'CreateDate',
  'ModifyDate',
  'Author',
  'Creator',
  'Producer',
]);

function formatMetadataValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((v) => String(v)).join(', ');
  if (value instanceof Uint8Array) return `<${value.byteLength} bytes>`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function classifyImageTagGroup(key: string): MetadataField['group'] {
  if (/^GPS|latitude|longitude/i.test(key)) return 'gps';
  if (/Make|Model|Lens|ISO|Exposure|FNumber|Focal|Aperture|Shutter|Flash/i.test(key)) {
    return 'camera';
  }
  if (/Date|Time|Width|Height|Orientation|ColorSpace/i.test(key)) return 'file';
  return 'other';
}

export async function inspectImageMetadata(buffer: ArrayBuffer): Promise<MetadataInspectResult> {
  const parsed = await exifr.parse(buffer, {
    tiff: true,
    exif: true,
    gps: true,
    iptc: true,
    xmp: true,
    icc: false,
  });

  if (!parsed || typeof parsed !== 'object') {
    return { fields: [], hasGps: false, sensitiveCount: 0, totalCount: 0 };
  }

  const fields: MetadataField[] = [];
  let hasGps = false;
  let sensitiveCount = 0;

  for (const [key, rawValue] of Object.entries(parsed)) {
    if (rawValue === undefined || rawValue === null) continue;
    const formatted = formatMetadataValue(rawValue);
    if (!formatted) continue;

    const group = classifyImageTagGroup(key);
    const sensitive = group === 'gps' || SENSITIVE_KEYS.has(key);
    if (group === 'gps') hasGps = true;
    if (sensitive) sensitiveCount += 1;

    fields.push({ group, key, value: formatted, sensitive });
  }

  return {
    fields,
    hasGps,
    sensitiveCount,
    totalCount: fields.length,
  };
}

/**
 * Losslessly strips EXIF/XMP (APP1), JUMBF/C2PA Content Credentials (APP11),
 * IPTC/Photoshop (APP13), and JPEG comments (COM) directly from JPEG marker
 * segments while preserving image pixels and ICC color profiles (APP2).
 */
export function stripJpegMetadataLossless(buffer: ArrayBuffer): Uint8Array {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error('Invalid JPEG header: expected SOI marker (0xFFD8).');
  }

  const chunks: Uint8Array[] = [bytes.subarray(0, 2)]; // SOI
  let offset = 2;

  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      // Unexpected byte before SOS; append remainder to avoid corrupting stream
      chunks.push(bytes.subarray(offset));
      break;
    }

    // Skip fill bytes (0xFF)
    while (offset < bytes.length && bytes[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= bytes.length) break;

    const marker = bytes[offset - 1];
    const code = bytes[offset];
    offset += 1;

    // SOS (0xDA) or EOI (0xD9): entropy-coded image stream starts here; copy verbatim
    if (code === 0xda || code === 0xd9) {
      chunks.push(new Uint8Array([marker, code]));
      if (offset < bytes.length) {
        chunks.push(bytes.subarray(offset));
      }
      break;
    }

    // Standalone markers without length (RST0-RST7, TEM)
    if ((code >= 0xd0 && code <= 0xd7) || code === 0x01) {
      chunks.push(new Uint8Array([marker, code]));
      continue;
    }

    if (offset + 1 >= bytes.length) break;
    const segmentLength = (bytes[offset] << 8) | bytes[offset + 1];
    if (segmentLength < 2 || offset + segmentLength > bytes.length) {
      throw new Error('Corrupted JPEG marker segment encountered while stripping metadata.');
    }

    const segmentEnd = offset + segmentLength;

    // Strip APP1 (0xE1: EXIF/XMP), APP11 (0xEB: JUMBF/C2PA), APP13 (0xED: IPTC), COM (0xFE: Comments)
    const shouldStrip = code === 0xe1 || code === 0xeb || code === 0xed || code === 0xfe;
    if (!shouldStrip) {
      chunks.push(new Uint8Array([marker, code]));
      chunks.push(bytes.subarray(offset, segmentEnd));
    }

    offset = segmentEnd;
  }

  const totalLength = chunks.reduce((sum, part) => sum + part.byteLength, 0);
  const out = new Uint8Array(totalLength);
  let writePos = 0;
  for (const part of chunks) {
    out.set(part, writePos);
    writePos += part.byteLength;
  }
  return out;
}

export async function cleanJpegMetadataAndVerify(
  buffer: ArrayBuffer,
): Promise<MetadataCleanResult> {
  const stripped = stripJpegMetadataLossless(buffer);
  const outBuffer = new Uint8Array(stripped.byteLength);
  outBuffer.set(stripped);

  const verification = await inspectImageMetadata(outBuffer.buffer);
  return {
    buffer: outBuffer.buffer,
    mimeType: 'image/jpeg',
    method: 'lossless-segment-strip',
    remainingTags: verification.totalCount,
    remainingGps: verification.hasGps,
  };
}

export async function inspectPdfMetadata(buffer: ArrayBuffer): Promise<MetadataInspectResult> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const pairs: Array<[string, string | undefined, boolean]> = [
    ['Title', doc.getTitle(), false],
    ['Author', doc.getAuthor(), true],
    ['Subject', doc.getSubject(), false],
    ['Creator', doc.getCreator(), true],
    ['Producer', doc.getProducer(), true],
    ['Keywords', doc.getKeywords(), false],
    ['CreationDate', doc.getCreationDate()?.toISOString(), true],
    ['ModificationDate', doc.getModificationDate()?.toISOString(), true],
    ['PageCount', String(doc.getPageCount()), false],
  ];

  const fields: MetadataField[] = pairs
    .filter(([, val]) => Boolean(val && val.trim().length > 0))
    .map(([key, val, sensitive]) => ({
      group: 'document',
      key,
      value: val as string,
      sensitive,
    }));

  const sensitiveCount = fields.filter((f) => f.sensitive).length;
  return {
    fields,
    hasGps: false,
    sensitiveCount,
    totalCount: fields.length,
  };
}

export async function wipePdfMetadata(buffer: ArrayBuffer): Promise<MetadataCleanResult> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setCreator('');
  doc.setProducer('');

  // Also clear XMP Metadata stream from Catalog if present
  const catalog = doc.catalog;
  for (const key of catalog.keys()) {
    if (key.decodeText() === 'Metadata') {
      catalog.delete(key);
    }
  }

  const saved = await doc.save();
  const copy = new Uint8Array(saved.byteLength);
  copy.set(saved);

  const verification = await inspectPdfMetadata(copy.buffer);
  const nonCountTags = verification.fields.filter((f) => f.key !== 'PageCount').length;

  return {
    buffer: copy.buffer,
    mimeType: 'application/pdf',
    method: 'pdf-metadata-wipe',
    remainingTags: nonCountTags,
    remainingGps: false,
  };
}
