import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";

export type OfflineQueueItemType = "progress" | "task";

export interface OfflineQueueItem {
  /** Dedup key — e.g. `progress:123` or `task:456`. One pending item per key. */
  key: string;
  /** Unique ID assigned at enqueue time. Used for exact removal after sync. */
  opId: string;
  type: OfflineQueueItemType;
  resourceId: number;
  data: Record<string, unknown>;
  timestamp: number;
}

/** Callers omit opId — it is generated internally by enqueue(). */
export type EnqueueInput = Omit<OfflineQueueItem, "opId">;

type PatchFn = (args: { id: number; data: Record<string, unknown> }) => Promise<unknown>;

interface UseOfflineQueueOptions {
  patchProject: PatchFn;
  patchTask: PatchFn;
  baseUrl: string;
}

const STORAGE_KEY = "buildos_offline_queue_v1";
const POLL_INTERVAL_MS = 5000;

function makeOpId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function loadQueue(): Promise<OfflineQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OfflineQueueItem[]) : [];
  } catch {
    return [];
  }
}

async function persistQueue(items: OfflineQueueItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // non-fatal — items remain in memory
  }
}

async function checkConnectivity(baseUrl: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${baseUrl}/api/health`, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.status < 500;
  } catch {
    return false;
  }
}

/** Return true when the error looks like a non-retryable client error (4xx, not 429). */
function isClientError(err: unknown): boolean {
  if (err && typeof err === "object") {
    const status =
      (err as { status?: number }).status ??
      (err as { response?: { status?: number } }).response?.status;
    if (typeof status === "number" && status >= 400 && status < 500 && status !== 429) {
      return true;
    }
  }
  return false;
}

export function useOfflineQueue({ patchProject, patchTask, baseUrl }: UseOfflineQueueOptions) {
  const [queue, setQueue] = useState<OfflineQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Always-current ref so drain callback reads live queue without stale closure
  const queueRef = useRef<OfflineQueueItem[]>([]);
  const isSyncingRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  // Load persisted queue on mount
  useEffect(() => {
    loadQueue().then((stored) => {
      if (stored.length > 0) {
        setQueue(stored);
      }
    });
  }, []);

  const drainQueue = useCallback(async () => {
    if (isSyncingRef.current) return;
    if (queueRef.current.length === 0) return;

    const online = await checkConnectivity(baseUrl);
    if (!online) return;

    isSyncingRef.current = true;
    setIsSyncing(true);

    // Snapshot the queue at the start of this cycle. We only attempt items
    // visible NOW. Any item enqueued during sync will be picked up next cycle.
    const snapshot = [...queueRef.current];

    // Track exactly which opIds were successfully synced or permanently rejected.
    // Keyed removal would be wrong: a newer edit (same key, different opId/value)
    // could have been enqueued during the sync and must not be discarded.
    const processedOpIds = new Set<string>();

    for (const item of snapshot) {
      try {
        if (item.type === "progress") {
          await patchProject({ id: item.resourceId, data: item.data });
        } else {
          await patchTask({ id: item.resourceId, data: item.data });
        }
        processedOpIds.add(item.opId);
      } catch (err) {
        if (isClientError(err)) {
          // Permanent client error (e.g. 400, 403, 404) — remove to avoid
          // an infinite retry loop for an item that will never succeed.
          processedOpIds.add(item.opId);
        }
        // Network / server errors: leave in queue, retry next cycle.
      }
    }

    if (processedOpIds.size > 0) {
      // Functional update against the *current* state, not the snapshot.
      // Items enqueued while we were syncing have different opIds and survive.
      setQueue((prev) => {
        const next = prev.filter((item) => !processedOpIds.has(item.opId));
        persistQueue(next);
        return next;
      });
    }

    isSyncingRef.current = false;
    setIsSyncing(false);
  }, [baseUrl, patchProject, patchTask]);

  // Start polling when items are queued; stop when queue empties
  useEffect(() => {
    if (queue.length === 0) {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      return;
    }

    if (!pollTimerRef.current) {
      drainQueue();
      pollTimerRef.current = setInterval(drainQueue, POLL_INTERVAL_MS);
    }

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [queue.length, drainQueue]);

  /**
   * Enqueue an update. `key` deduplicates at enqueue time — a later call with
   * the same key replaces the earlier one so only the most-recent value per
   * resource is pending. Each enqueue gets a fresh `opId` so the drain loop
   * can safely delete only the exact item it synced.
   */
  const enqueue = useCallback((input: EnqueueInput) => {
    const item: OfflineQueueItem = { ...input, opId: makeOpId() };
    setQueue((prev) => {
      // Dedup: remove any existing item with the same key, then append newest
      const next = prev.filter((q) => q.key !== item.key);
      next.push(item);
      persistQueue(next);
      return next;
    });
  }, []);

  /** Set of dedup keys currently waiting in the queue. */
  const pendingKeys = new Set(queue.map((item) => item.key));

  return {
    pendingCount: queue.length,
    pendingKeys,
    isSyncing,
    enqueue,
    drainQueue,
  };
}
