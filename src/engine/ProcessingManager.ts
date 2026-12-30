import { detectBrowserCapabilities } from './capabilities';
import type {
  BrowserCapabilities,
  EngineKind,
  ProgressPayload,
  WorkerInboundMessage,
  WorkerOutboundMessage,
} from './types';

interface PendingJob {
  readonly jobId: string;
  readonly resolve: (value: unknown) => void;
  readonly reject: (reason: Error) => void;
  readonly onProgress?: (progress: ProgressPayload) => void;
}

interface WorkerSlot {
  worker: Worker;
  busy: boolean;
  idleTimer: ReturnType<typeof setTimeout> | null;
  activeJob: PendingJob | null;
}

const IDLE_RELEASE_MS = 60_000;

function createWorkerInstance(kind: EngineKind): Worker {
  switch (kind) {
    case 'archive':
      return new Worker(new URL('./workers/archive.worker.ts', import.meta.url), {
        type: 'module',
      });
    case 'image':
      return new Worker(new URL('./workers/image.worker.ts', import.meta.url), {
        type: 'module',
      });
    case 'metadata':
      return new Worker(new URL('./workers/metadata.worker.ts', import.meta.url), {
        type: 'module',
      });
    case 'pdf':
      return new Worker(new URL('./workers/pdf.worker.ts', import.meta.url), {
        type: 'module',
      });
  }
}

export class ProcessingCancelledError extends Error {
  constructor(message = 'Processing cancelled by user.') {
    super(message);
    this.name = 'ProcessingCancelledError';
  }
}

/**
 * Coordinates Web Worker lifecycles across all utility tools:
 * - Reuses warm workers within a batch, releasing idle workers after 60s
 * - Transfers ArrayBuffers with zero-copy semantics
 * - Terminates hung/cancelled workers cleanly without leaving zombie CPU work
 */
export class ProcessingManager {
  private readonly pools = new Map<EngineKind, WorkerSlot[]>();
  private jobCounter = 0;
  private cachedCapabilities: BrowserCapabilities | null = null;

  getCapabilities(): BrowserCapabilities {
    if (!this.cachedCapabilities) {
      this.cachedCapabilities = detectBrowserCapabilities();
    }
    return this.cachedCapabilities;
  }

  async runJob<TPayload, TResult>(
    kind: EngineKind,
    action: string,
    payload: TPayload,
    options?: {
      transfer?: Transferable[];
      signal?: AbortSignal;
      onProgress?: (progress: ProgressPayload) => void;
    },
  ): Promise<TResult> {
    const caps = this.getCapabilities();
    if (!caps.webWorkers) {
      throw new Error('This browser does not support Web Workers required for local processing.');
    }
    if (!caps.webAssembly) {
      throw new Error('WebAssembly is disabled or unsupported in this browser.');
    }
    if (options?.signal?.aborted) {
      throw new ProcessingCancelledError();
    }

    const jobId = `${kind}-${++this.jobCounter}`;
    const slot = this.acquireSlot(kind);

    return new Promise<TResult>((resolve, reject) => {
      const cleanupAbort = () => {
        options?.signal?.removeEventListener('abort', handleAbort);
      };

      const handleAbort = () => {
        cleanupAbort();
        this.terminateSlot(kind, slot);
        reject(new ProcessingCancelledError());
      };

      if (options?.signal) {
        options.signal.addEventListener('abort', handleAbort, { once: true });
      }

      slot.busy = true;
      slot.activeJob = {
        jobId,
        resolve: (value) => {
          cleanupAbort();
          resolve(value as TResult);
        },
        reject: (err) => {
          cleanupAbort();
          reject(err);
        },
        onProgress: options?.onProgress,
      };

      const message: WorkerInboundMessage<TPayload> = { jobId, action, payload };
      slot.worker.postMessage(message, options?.transfer ?? []);
    });
  }

  /**
   * Executes a batch of independent file jobs while respecting device-safe worker concurrency
   * (1 worker sequentially on mobile/low-memory devices, up to 3 on desktop).
   */
  async runBatch<TItem, TResult>(
    items: readonly TItem[],
    workerFn: (item: TItem, index: number) => Promise<TResult>,
    options?: {
      concurrency?: number;
      signal?: AbortSignal;
      onItemDone?: (index: number, result: TResult) => void;
      onItemError?: (index: number, error: Error) => void;
    },
  ): Promise<Array<{ ok: true; value: TResult } | { ok: false; error: Error }>> {
    const caps = this.getCapabilities();
    const limit = Math.max(1, options?.concurrency ?? caps.recommendedMaxWorkers);
    const results: Array<{ ok: true; value: TResult } | { ok: false; error: Error }> = new Array(
      items.length,
    );
    let cursor = 0;

    const runNext = async (): Promise<void> => {
      while (cursor < items.length) {
        if (options?.signal?.aborted) {
          throw new ProcessingCancelledError();
        }
        const index = cursor++;
        try {
          const value = await workerFn(items[index], index);
          results[index] = { ok: true, value };
          options?.onItemDone?.(index, value);
        } catch (rawError) {
          if (rawError instanceof ProcessingCancelledError) {
            throw rawError;
          }
          const error = rawError instanceof Error ? rawError : new Error(String(rawError));
          results[index] = { ok: false, error };
          options?.onItemError?.(index, error);
        }
      }
    };

    const workers = Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, () =>
      runNext(),
    );
    await Promise.all(workers);
    return results;
  }

  disposeAll(): void {
    for (const [kind, slots] of this.pools.entries()) {
      for (const slot of [...slots]) {
        this.terminateSlot(kind, slot);
      }
    }
    this.pools.clear();
  }

  private acquireSlot(kind: EngineKind): WorkerSlot {
    let slots = this.pools.get(kind);
    if (!slots) {
      slots = [];
      this.pools.set(kind, slots);
    }

    const idleSlot = slots.find((s) => !s.busy);
    if (idleSlot) {
      if (idleSlot.idleTimer) {
        clearTimeout(idleSlot.idleTimer);
        idleSlot.idleTimer = null;
      }
      return idleSlot;
    }

    const worker = createWorkerInstance(kind);
    const slot: WorkerSlot = {
      worker,
      busy: false,
      idleTimer: null,
      activeJob: null,
    };

    worker.onmessage = (event: MessageEvent<WorkerOutboundMessage>) => {
      const msg = event.data;
      const job = slot.activeJob;
      if (!job || msg.jobId !== job.jobId) return;

      if (msg.type === 'progress') {
        job.onProgress?.({ jobId: msg.jobId, progress: msg.progress, stage: msg.stage });
        return;
      }

      slot.activeJob = null;
      slot.busy = false;
      this.scheduleIdleRelease(kind, slot);

      if (msg.type === 'result') {
        job.resolve(msg.result);
      } else {
        job.reject(new Error(msg.message || 'Worker processing error.'));
      }
    };

    worker.onerror = (event: ErrorEvent) => {
      const job = slot.activeJob;
      this.terminateSlot(kind, slot);
      if (job) {
        job.reject(new Error(event.message || 'Unexpected worker crash during processing.'));
      }
    };

    slots.push(slot);
    return slot;
  }

  private scheduleIdleRelease(kind: EngineKind, slot: WorkerSlot): void {
    if (slot.idleTimer) clearTimeout(slot.idleTimer);
    slot.idleTimer = setTimeout(() => {
      if (!slot.busy) {
        this.terminateSlot(kind, slot);
      }
    }, IDLE_RELEASE_MS);
  }

  private terminateSlot(kind: EngineKind, slot: WorkerSlot): void {
    if (slot.idleTimer) {
      clearTimeout(slot.idleTimer);
      slot.idleTimer = null;
    }
    slot.worker.terminate();
    slot.activeJob = null;
    slot.busy = false;
    const slots = this.pools.get(kind);
    if (slots) {
      const index = slots.indexOf(slot);
      if (index !== -1) slots.splice(index, 1);
    }
  }
}

export const processingManager = new ProcessingManager();
