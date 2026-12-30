import { useCallback, useEffect, useRef, useState } from 'react';
import { ObjectUrlRegistry } from '@/engine/objectUrlRegistry';
import { ProcessingCancelledError, processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ArchiveEntryInput, ArchivePackResult } from '@/engine/types';
import type { QueueItemStatus } from './BatchQueue';

export interface ManagedBatchEntry<TOutput> {
  readonly id: string;
  readonly file: File;
  readonly inputUrl: string;
  readonly status: QueueItemStatus;
  readonly output?: TOutput;
  readonly outputName?: string;
  readonly outputBytes?: number;
  readonly outputUrl?: string;
  readonly errorMessage?: string;
}

export interface BatchProcessStepResult<TOutput> {
  readonly output: TOutput;
  readonly outputBlob: Blob;
  readonly outputName: string;
}

export function useBatchProcessor<TOutput>(zipArchiveName: string) {
  const [entries, setEntries] = useState<Array<ManagedBatchEntry<TOutput>>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [progressState, setProgressState] = useState({ completed: 0, total: 0, label: '' });
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const urlRegistryRef = useRef(new ObjectUrlRegistry());
  const abortControllerRef = useRef<AbortController | null>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    const registry = urlRegistryRef.current;
    return () => {
      abortControllerRef.current?.abort();
      registry.revokeAll();
    };
  }, []);

  const addFiles = useCallback((files: File[]) => {
    setErrorBanner(null);
    const created: Array<ManagedBatchEntry<TOutput>> = files.map((file) => {
      const id = `item-${++idCounterRef.current}`;
      const inputUrl = urlRegistryRef.current.create(file);
      return {
        id,
        file,
        inputUrl,
        status: 'queued',
      };
    });

    setEntries((prev) => [...prev, ...created]);
    setActiveId((prev) => prev ?? created[0]?.id ?? null);
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        urlRegistryRef.current.revoke(target.inputUrl);
        urlRegistryRef.current.revoke(target.outputUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setActiveId((prev) => (prev === id ? null : prev));
  }, []);

  const clearAll = useCallback(() => {
    abortControllerRef.current?.abort();
    urlRegistryRef.current.revokeAll();
    setEntries([]);
    setActiveId(null);
    setErrorBanner(null);
    setProgressState({ completed: 0, total: 0, label: '' });
  }, []);

  const runAll = useCallback(
    async (
      processItem: (
        entry: ManagedBatchEntry<TOutput>,
        signal: AbortSignal,
      ) => Promise<BatchProcessStepResult<TOutput>>,
      actionLabel: string,
    ) => {
      if (entries.length === 0 || isProcessing) return;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsProcessing(true);
      setIsCancelling(false);
      setErrorBanner(null);
      setProgressState({ completed: 0, total: entries.length, label: actionLabel });

      // Reset previous outputs safely before reprocessing
      setEntries((prev) =>
        prev.map((item) => {
          if (item.outputUrl) urlRegistryRef.current.revoke(item.outputUrl);
          return {
            ...item,
            status: 'processing',
            output: undefined,
            outputUrl: undefined,
            outputBytes: undefined,
            errorMessage: undefined,
          };
        }),
      );

      let completedCount = 0;

      try {
        await processingManager.runBatch(
          entries,
          async (entry) => processItem(entry, controller.signal),
          {
            signal: controller.signal,
            onItemDone: (index, stepResult) => {
              completedCount += 1;
              const targetId = entries[index].id;
              const outputUrl = urlRegistryRef.current.create(stepResult.outputBlob);
              setProgressState({
                completed: completedCount,
                total: entries.length,
                label: actionLabel,
              });
              setEntries((prev) =>
                prev.map((item) =>
                  item.id === targetId
                    ? {
                        ...item,
                        status: 'done',
                        output: stepResult.output,
                        outputName: stepResult.outputName,
                        outputBytes: stepResult.outputBlob.size,
                        outputUrl,
                      }
                    : item,
                ),
              );
            },
            onItemError: (index, error) => {
              completedCount += 1;
              const targetId = entries[index].id;
              setProgressState({
                completed: completedCount,
                total: entries.length,
                label: actionLabel,
              });
              setEntries((prev) =>
                prev.map((item) =>
                  item.id === targetId
                    ? {
                        ...item,
                        status: 'error',
                        errorMessage: error.message,
                      }
                    : item,
                ),
              );
            },
          },
        );
      } catch (err) {
        if (err instanceof ProcessingCancelledError) {
          setEntries((prev) =>
            prev.map((item) =>
              item.status === 'processing'
                ? { ...item, status: 'queued', errorMessage: 'Cancelled before completion.' }
                : item,
            ),
          );
        } else {
          setErrorBanner(err instanceof Error ? err.message : String(err));
        }
      } finally {
        abortControllerRef.current = null;
        setIsProcessing(false);
        setIsCancelling(false);
      }
    },
    [entries, isProcessing],
  );

  const cancelProcessing = useCallback(() => {
    if (!abortControllerRef.current) return;
    setIsCancelling(true);
    abortControllerRef.current.abort();
  }, []);

  const downloadItem = useCallback(
    async (id: string) => {
      const target = entries.find((item) => item.id === id);
      if (!target?.outputUrl || !target.outputName) return;
      const response = await fetch(target.outputUrl);
      const blob = await response.blob();
      triggerBlobDownload(blob, target.outputName);
    },
    [entries],
  );

  const downloadAllZip = useCallback(async () => {
    const readyItems = entries.filter((item) => item.status === 'done' && item.outputUrl);
    if (readyItems.length === 0 || isZipping) return;

    setIsZipping(true);
    setErrorBanner(null);
    try {
      const archiveEntries: ArchiveEntryInput[] = await Promise.all(
        readyItems.map(async (item) => {
          const response = await fetch(item.outputUrl as string);
          const buffer = await response.arrayBuffer();
          return {
            name: item.outputName ?? item.file.name,
            data: buffer,
          };
        }),
      );

      const packed = await processingManager.runJob<
        { entries: ArchiveEntryInput[] },
        ArchivePackResult
      >('archive', 'packZip', { entries: archiveEntries }, {
        transfer: archiveEntries.map((e) => e.data),
      });

      triggerBlobDownload(new Blob([packed.buffer], { type: 'application/zip' }), zipArchiveName);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to create ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  }, [entries, isZipping, zipArchiveName]);

  return {
    entries,
    activeId,
    setActiveId,
    isProcessing,
    isCancelling,
    isZipping,
    progressState,
    errorBanner,
    setErrorBanner,
    addFiles,
    removeEntry,
    clearAll,
    runAll,
    cancelProcessing,
    downloadItem,
    downloadAllZip,
  };
}
