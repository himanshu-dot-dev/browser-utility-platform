import { unzipSync, zipSync, type Zippable } from 'fflate';
import type { ArchiveEntryInput, ArchivePackResult } from '../types';

function deduplicateFilename(rawName: string, seen: Map<string, number>): string {
  const safeName = rawName.replace(/^\/+/, '') || 'file';
  const count = seen.get(safeName) ?? 0;
  seen.set(safeName, count + 1);
  if (count === 0) return safeName;

  const dotIdx = safeName.lastIndexOf('.');
  if (dotIdx > 0) {
    return `${safeName.slice(0, dotIdx)} (${count + 1})${safeName.slice(dotIdx)}`;
  }
  return `${safeName} (${count + 1})`;
}

export function packZipArchive(
  entries: readonly ArchiveEntryInput[],
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 = 6,
): ArchivePackResult {
  const tree: Zippable = {};
  const seen = new Map<string, number>();

  for (const entry of entries) {
    const uniqueName = deduplicateFilename(entry.name, seen);
    tree[uniqueName] = [new Uint8Array(entry.data), { level }];
  }

  const packed = zipSync(tree, { level });
  const copy = new Uint8Array(packed.byteLength);
  copy.set(packed);

  return {
    buffer: copy.buffer,
    fileCount: entries.length,
    byteLength: copy.byteLength,
  };
}

export function unpackZipArchive(
  buffer: ArrayBuffer,
): Array<{ readonly name: string; readonly buffer: ArrayBuffer }> {
  const unpacked = unzipSync(new Uint8Array(buffer));
  return Object.entries(unpacked)
    .filter(([name]) => !name.endsWith('/'))
    .map(([name, bytes]) => {
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      return { name, buffer: copy.buffer };
    });
}
