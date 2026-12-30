import { packZipArchive, unpackZipArchive } from '../codecs/archiveCodec';
import type { ArchiveEntryInput } from '../types';
import { registerWorkerHandlers } from './workerRuntime';

registerWorkerHandlers({
  packZip: (payload: { entries: ArchiveEntryInput[]; level?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 }, progress) => {
    progress(15, 'Packing ZIP archive');
    const result = packZipArchive(payload.entries, payload.level ?? 6);
    progress(100, 'ZIP ready');
    return { result, transfer: [result.buffer] };
  },
  unpackZip: (payload: { buffer: ArrayBuffer }, progress) => {
    progress(20, 'Reading ZIP entries');
    const entries = unpackZipArchive(payload.buffer);
    progress(100, 'Extracted');
    return {
      result: entries,
      transfer: entries.map((e) => e.buffer),
    };
  },
});
