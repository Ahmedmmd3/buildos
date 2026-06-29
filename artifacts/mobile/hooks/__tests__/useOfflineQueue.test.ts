/**
 * Tests for useOfflineQueue — persistence across cold starts.
 *
 * Covers:
 *  1. Enqueuing an item (with note + photoUrl) writes it to AsyncStorage.
 *  2. A fresh hook mount (simulating a cold start) reads the persisted queue
 *     back from AsyncStorage; when offline the items remain (not flushed).
 *  3. When connectivity is restored after a cold start, drainQueue fires and
 *     calls patchTask with the complete evidence payload (status, note, photoUrl).
 *  4. Re-enqueuing the same key deduplicates (only most-recent item in storage).
 *
 * AsyncStorage: uses the official in-process mock (in-memory).
 * fetch: mocked per-test to simulate offline (throws) or online (HEAD 200).
 *
 * RNTL v14 note: renderHook (like render) returns a Promise in RNTL v14 /
 * React 19 — it must be awaited before accessing result.current.
 */

jest.mock(
  "@react-native-async-storage/async-storage",
  () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

import AsyncStorage from "@react-native-async-storage/async-storage";
import { renderHook, waitFor } from "@testing-library/react-native";
import { useOfflineQueue } from "../useOfflineQueue";

const STORAGE_KEY = "buildos_offline_queue_v1";
const BASE_URL = "https://test.example.com";

function makePatchers() {
  return {
    patchProject: jest.fn().mockResolvedValue(undefined),
    patchTask: jest.fn().mockResolvedValue(undefined),
  };
}

function mockOnline() {
  global.fetch = jest.fn().mockResolvedValue({ status: 200 }) as jest.Mock;
}

function mockOffline() {
  global.fetch = jest.fn().mockRejectedValue(new Error("Network error")) as jest.Mock;
}

/** Flush pending microtasks (needed after fire-and-forget async calls). */
async function flushMicrotasks() {
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

// ── 1. Enqueue persists evidence fields to AsyncStorage ───────────────────────

it("enqueue() writes note and photoUrl to AsyncStorage", async () => {
  mockOffline();
  const { patchProject, patchTask } = makePatchers();

  // In RNTL v14, renderHook is async — await it so result.current is available.
  const { result } = await renderHook(() =>
    useOfflineQueue({ patchProject, patchTask, baseUrl: BASE_URL }),
  );

  result.current.enqueue({
    key: "task:42",
    type: "task",
    resourceId: 42,
    data: {
      status: "done",
      note: "Inspection passed",
      photoUrl: "https://cdn.example.com/photo.jpg",
    },
    timestamp: Date.now(),
  });

  // persistQueue is fire-and-forget; flush its Promise chain.
  await flushMicrotasks();

  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  expect(raw).not.toBeNull();
  const stored = JSON.parse(raw!) as Array<{ key: string; data: Record<string, unknown> }>;
  expect(stored).toHaveLength(1);
  expect(stored[0].key).toBe("task:42");
  expect(stored[0].data).toMatchObject({
    status: "done",
    note: "Inspection passed",
    photoUrl: "https://cdn.example.com/photo.jpg",
  });
});

// ── 2. Cold-start recovery — offline items remain in storage ──────────────────

it("pending evidence items survive a cold start (stay in storage when offline)", async () => {
  mockOffline();

  const seedItem = {
    key: "task:99",
    opId: "seed-op-1",
    type: "task" as const,
    resourceId: 99,
    data: {
      status: "done",
      note: "Roof sealed",
      photoUrl: "https://cdn.example.com/roof.jpg",
    },
    timestamp: Date.now() - 60_000,
  };

  // Simulate items written by a previous app session (cold-start scenario).
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([seedItem]));

  const { patchProject, patchTask } = makePatchers();

  // Mounting the hook triggers loadQueue, which reads from AsyncStorage.
  // Awaiting renderHook lets the initial effects settle before we assert.
  await renderHook(() =>
    useOfflineQueue({ patchProject, patchTask, baseUrl: BASE_URL }),
  );

  await flushMicrotasks();

  // The item must still be in storage — no connectivity means no sync.
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  expect(raw).not.toBeNull();
  const stored = JSON.parse(raw!) as Array<{ key: string }>;
  expect(stored).toHaveLength(1);
  expect(stored[0].key).toBe("task:99");

  expect(patchTask).not.toHaveBeenCalled();
});

// ── 3. Sync fires after cold start when connectivity returns ──────────────────

it("queued evidence syncs (patchTask with full payload) when connectivity is restored", async () => {
  mockOnline();

  const seedItem = {
    key: "task:77",
    opId: "seed-op-2",
    type: "task" as const,
    resourceId: 77,
    data: {
      status: "done",
      note: "Foundation checked",
      photoUrl: "https://cdn.example.com/foundation.jpg",
    },
    timestamp: Date.now() - 120_000,
  };

  // Simulate items from a previous session — cold start + connectivity restored.
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([seedItem]));

  const { patchProject, patchTask } = makePatchers();

  // Mount online. The hook loads items then auto-kicks off drainQueue.
  await renderHook(() =>
    useOfflineQueue({ patchProject, patchTask, baseUrl: BASE_URL }),
  );

  // waitFor retries until patchTask is called, driving microtask resolution.
  await waitFor(
    () => {
      expect(patchTask).toHaveBeenCalledWith({
        id: 77,
        data: {
          status: "done",
          note: "Foundation checked",
          photoUrl: "https://cdn.example.com/foundation.jpg",
        },
      });
    },
    { timeout: 5000 },
  );

  // The item should be cleared from storage after a successful sync.
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const remaining = raw ? (JSON.parse(raw) as unknown[]) : [];
    expect(remaining).toHaveLength(0);
  });
});

// ── 4. Dedup: re-enqueuing same key replaces in storage ───────────────────────

it("re-enqueuing the same key replaces the previous entry in AsyncStorage", async () => {
  mockOffline();
  const { patchProject, patchTask } = makePatchers();

  const { result } = await renderHook(() =>
    useOfflineQueue({ patchProject, patchTask, baseUrl: BASE_URL }),
  );

  result.current.enqueue({
    key: "task:55",
    type: "task",
    resourceId: 55,
    data: { status: "in-progress" },
    timestamp: Date.now(),
  });

  await flushMicrotasks();

  result.current.enqueue({
    key: "task:55",
    type: "task",
    resourceId: 55,
    data: {
      status: "done",
      note: "Updated note",
      photoUrl: "https://cdn.example.com/update.jpg",
    },
    timestamp: Date.now(),
  });

  // Use waitFor so the assertion retries until persistQueue resolves.
  await waitFor(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw!) as Array<{ key: string; data: Record<string, unknown> }>;
    // Only the latest value for this key must remain.
    expect(stored).toHaveLength(1);
    expect(stored[0].data).toMatchObject({
      status: "done",
      note: "Updated note",
      photoUrl: "https://cdn.example.com/update.jpg",
    });
  });
});
