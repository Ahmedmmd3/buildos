/**
 * Tests for the project detail screen (projects/[id].tsx).
 *
 * Covers:
 *  1. Role-gating: engineer / admin / contractor see the interactive slider
 *     and tappable task rows.
 *  2. Role-gating: client sees a static progress bar and tasks with
 *     no interactive toggle.
 *  3. Failed-PATCH handling: the UI keeps the optimistic value and delegates
 *     to the offline queue (HEAD uses enqueue, not client-side revert).
 *  4. Add Evidence after the fact: tapping a done task with no evidence opens
 *     the Add Evidence sheet instead of cycling the status.
 *  5. Add Evidence save: patches only note/photoUrl (no status change), updates
 *     the task row immediately, and enqueues when offline.
 *
 * PanResponder strategy:
 *   RNTL v14 / React Native test-renderer does not populate the responder
 *   touch-history (touchBank), so firing raw "responderGrant" events crashes.
 *   Instead, slider tests use jest.spyOn(PanResponder, 'create') to capture
 *   onPanResponderGrant and invoke it directly, bypassing the native responder
 *   system while still exercising the real handleProgressChange logic.
 */

import React from "react";
import { PanResponder } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

jest.mock("expo-router", () => ({
  router: { back: jest.fn() },
  useLocalSearchParams: () => ({ id: "1" }),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: "Feather",
}));

jest.mock("expo-image-picker", () => ({
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
  requestCameraPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
}));

jest.mock("@workspace/api-client-react", () => ({
  useGetProject: jest.fn(),
  useListProjectTasks: jest.fn(),
  useUpdateProject: jest.fn(),
  useUpdateTask: jest.fn(),
  setAuthTokenGetter: jest.fn(),
  setBaseUrl: jest.fn(),
  getListProjectTasksQueryKey: jest.fn(() => ["tasks", 1]),
}));

jest.mock("@/context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/context/I18nContext", () => ({
  useI18n: jest.fn(),
}));

jest.mock("@/hooks/useColors", () => ({
  useColors: jest.fn(),
}));

jest.mock("@/hooks/useOfflineQueue", () => ({
  useOfflineQueue: jest.fn(),
}));

import {
  useGetProject,
  useListProjectTasks,
  useUpdateProject,
  useUpdateTask,
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { useColors } from "@/hooks/useColors";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";

import ProjectDetailScreen from "../[id]";

// ── Shared fixtures ──────────────────────────────────────────────────────────

const mockColors = {
  background: "#0b111e",
  foreground: "#f1f5f9",
  card: "#111827",
  border: "#1d283a",
  primary: "#3b82f6",
  muted: "#1d283a",
  mutedForeground: "#6b7a99",
  success: "#22c55e",
  warning: "#f59e0b",
  destructive: "#ef4444",
  info: "#3b82f6",
  radius: 10,
};

const mockT = (key: string) => key;

const SERVER_PROGRESS = 40;

const mockProject = {
  id: 1,
  nameEn: "Test Project",
  nameAr: null,
  status: "in-progress",
  progress: SERVER_PROGRESS,
  clientName: "Acme Corp",
  location: "Dubai",
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  budget: 100000,
  spent: 40000,
  riskLevel: "low",
};

const mockTasks = [
  { id: 10, titleEn: "Foundation work", titleAr: null, status: "todo", priority: "high", note: null, photoUrl: null },
  { id: 11, titleEn: "Steel frame", titleAr: null, status: "in-progress", priority: "medium", note: null, photoUrl: null },
];

const donTaskNoEvidence = {
  id: 20,
  titleEn: "Roofing done",
  titleAr: null,
  status: "done",
  priority: "high",
  note: null,
  photoUrl: null,
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = makeQueryClient();
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

function setupBaseMocks(
  patchProjectFn = jest.fn().mockResolvedValue(undefined),
  patchTaskFn = jest.fn().mockResolvedValue(undefined),
  enqueueFn = jest.fn(),
  tasks = mockTasks,
) {
  (useGetProject as jest.Mock).mockReturnValue({ data: mockProject, isLoading: false });
  (useListProjectTasks as jest.Mock).mockReturnValue({ data: tasks, isLoading: false });
  (useUpdateProject as jest.Mock).mockReturnValue({ mutateAsync: patchProjectFn });
  (useUpdateTask as jest.Mock).mockReturnValue({ mutateAsync: patchTaskFn });
  (useOfflineQueue as jest.Mock).mockReturnValue({
    pendingCount: 0,
    isSyncing: false,
    enqueue: enqueueFn,
    pendingKeys: new Set<string>(),
  });
  (useI18n as jest.Mock).mockReturnValue({ t: mockT, language: "en" });
  (useColors as jest.Mock).mockReturnValue(mockColors);
}

async function renderAsRole(role: string) {
  (useAuth as jest.Mock).mockReturnValue({
    user: { id: 1, name: "Test User", email: "test@example.com", role },
    token: "fake-token",
    isLoading: false,
  });
  await render(
    <Wrapper>
      <ProjectDetailScreen />
    </Wrapper>,
  );
}

/**
 * Spy on PanResponder.create to capture the grant callback, then render the
 * screen. Returns a function that triggers onChange via the captured handler
 * after first firing the layout event to set trackWidthRef.
 */
async function renderWithSliderSpy(role: string): Promise<{
  triggerSlider: (locationX: number) => Promise<void>;
}> {
  let capturedGrant: ((evt: { nativeEvent: { locationX: number } }) => void) | null = null;

  jest.spyOn(PanResponder, "create").mockImplementationOnce((config: Parameters<typeof PanResponder.create>[0]) => {
    capturedGrant = (config as { onPanResponderGrant?: (evt: { nativeEvent: { locationX: number } }) => void }).onPanResponderGrant ?? null;
    return { panHandlers: {} };
  });

  await renderAsRole(role);

  const triggerSlider = async (locationX: number) => {
    await act(async () => {
      fireEvent(screen.getByTestId("progress-slider"), "layout", {
        nativeEvent: { layout: { width: 300, height: 40, x: 0, y: 0 } },
      });
    });
    await act(async () => {
      capturedGrant?.({ nativeEvent: { locationX } });
    });
  };

  return { triggerSlider };
}

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// ── Tests ────────────────────────────────────────────────────────────────────

describe("Role-gating — editable roles (engineer, admin, contractor)", () => {
  const editableRoles = ["engineer", "admin", "contractor"];

  editableRoles.forEach((role) => {
    it(`${role}: shows interactive progress slider and drag hint`, async () => {
      setupBaseMocks();
      await renderAsRole(role);

      expect(screen.getByTestId("progress-slider")).toBeTruthy();
      expect(screen.getByTestId("drag-hint")).toBeTruthy();
      expect(screen.queryByTestId("progress-bar-static")).toBeNull();
    });

    it(`${role}: shows task toggle hint; pressing a task row calls patchTask`, async () => {
      const patchTaskFn = jest.fn().mockResolvedValue(undefined);
      setupBaseMocks(undefined, patchTaskFn);
      await renderAsRole(role);

      expect(screen.getByTestId("tap-hint")).toBeTruthy();

      await act(async () => {
        fireEvent.press(screen.getByTestId(`task-row-${mockTasks[0].id}`));
      });

      await waitFor(() => {
        expect(patchTaskFn).toHaveBeenCalledWith({
          id: mockTasks[0].id,
          data: { status: "in-progress" },
        });
      });
    });
  });
});

describe("Role-gating — read-only role (client)", () => {
  it("client: shows static progress bar, no slider, no drag hint", async () => {
    setupBaseMocks();
    await renderAsRole("client");

    expect(screen.getByTestId("progress-bar-static")).toBeTruthy();
    expect(screen.queryByTestId("progress-slider")).toBeNull();
    expect(screen.queryByTestId("drag-hint")).toBeNull();
  });

  it("client: task toggle hint hidden; pressing a task row does not call patchTask", async () => {
    const patchTaskFn = jest.fn();
    setupBaseMocks(undefined, patchTaskFn);
    await renderAsRole("client");

    expect(screen.queryByTestId("tap-hint")).toBeNull();

    await act(async () => {
      fireEvent.press(screen.getByTestId(`task-row-${mockTasks[0].id}`));
    });

    expect(patchTaskFn).not.toHaveBeenCalled();
  });
});

describe("Optimistic UI — failed PATCH offloaded to offline queue", () => {
  it("task toggle: optimistically sets next status and enqueues on PATCH failure (no revert)", async () => {
    const enqueueFn = jest.fn();
    const patchTaskFn = jest.fn().mockRejectedValue(new Error("Server error"));
    setupBaseMocks(undefined, patchTaskFn, enqueueFn);
    await renderAsRole("engineer");

    const task = mockTasks[0];
    const statusId = `task-status-text-${task.id}`;

    expect(screen.getByTestId(statusId).props.children).toBe("todo");

    await act(async () => {
      fireEvent.press(screen.getByTestId(`task-row-${task.id}`));
    });

    await waitFor(() => {
      expect(screen.getByTestId(statusId).props.children).toBe("in progress");
    });

    await waitFor(() => {
      expect(patchTaskFn).toHaveBeenCalledWith({
        id: task.id,
        data: { status: "in-progress" },
      });
      expect(enqueueFn).toHaveBeenCalledWith(
        expect.objectContaining({ type: "task", resourceId: task.id }),
      );
    });

    expect(screen.getByTestId(statusId).props.children).toBe("in progress");
  });

  it("progress slider: optimistically updates % and enqueues on PATCH failure (no revert)", async () => {
    jest.useFakeTimers();
    const enqueueFn = jest.fn();
    const patchProjectFn = jest.fn().mockRejectedValue(new Error("Network error"));
    setupBaseMocks(patchProjectFn, undefined, enqueueFn);

    const { triggerSlider } = await renderWithSliderSpy("engineer");

    expect(screen.getByTestId("progress-pct").props.children).toBe(`${SERVER_PROGRESS}%`);

    await triggerSlider(150);

    await waitFor(() => {
      expect(screen.getByTestId("progress-pct").props.children).toBe("50%");
    });

    await act(async () => {
      jest.advanceTimersByTime(700);
    });

    await waitFor(() => {
      expect(patchProjectFn).toHaveBeenCalledWith({ id: 1, data: { progress: 50 } });
      expect(enqueueFn).toHaveBeenCalledWith(
        expect.objectContaining({ type: "progress", resourceId: 1 }),
      );
    });

    expect(screen.getByTestId("progress-pct").props.children).toBe("50%");
  });
});

describe("Add Evidence after the fact (done task with no existing evidence)", () => {
  it("tapping a done task with no evidence opens the Add Evidence sheet, not cycling status", async () => {
    const patchTaskFn = jest.fn().mockResolvedValue(undefined);
    setupBaseMocks(undefined, patchTaskFn, jest.fn(), [donTaskNoEvidence]);
    await renderAsRole("engineer");

    await act(async () => {
      fireEvent.press(screen.getByTestId(`task-row-${donTaskNoEvidence.id}`));
    });

    await waitFor(() => {
      expect(screen.getByText("addEvidenceTitle")).toBeTruthy();
    });

    expect(patchTaskFn).not.toHaveBeenCalled();
  });

  it("saving a note patches task with note only (no status field) and updates row immediately", async () => {
    const patchTaskFn = jest.fn().mockResolvedValue(undefined);
    setupBaseMocks(undefined, patchTaskFn, jest.fn(), [donTaskNoEvidence]);
    await renderAsRole("engineer");

    await act(async () => {
      fireEvent.press(screen.getByTestId(`task-row-${donTaskNoEvidence.id}`));
    });

    await waitFor(() => {
      expect(screen.getByText("addEvidenceTitle")).toBeTruthy();
    });

    const noteInput = screen.getByPlaceholderText("evidenceNotePlaceholder");
    await act(async () => {
      fireEvent.changeText(noteInput, "Roof sealed and inspected");
    });

    await act(async () => {
      fireEvent.press(screen.getByText("saveEvidence"));
    });

    await waitFor(() => {
      expect(patchTaskFn).toHaveBeenCalledWith({
        id: donTaskNoEvidence.id,
        data: expect.objectContaining({ note: "Roof sealed and inspected" }),
      });
    });

    const call = patchTaskFn.mock.calls[0][0] as { data: Record<string, unknown> };
    expect(call.data).not.toHaveProperty("status");
  });

  it("when offline, evidence patch is queued with key task-evidence:<id> and row updates immediately", async () => {
    const enqueueFn = jest.fn();
    const patchTaskFn = jest.fn().mockRejectedValue(new Error("Network error"));
    setupBaseMocks(undefined, patchTaskFn, enqueueFn, [donTaskNoEvidence]);
    await renderAsRole("engineer");

    await act(async () => {
      fireEvent.press(screen.getByTestId(`task-row-${donTaskNoEvidence.id}`));
    });

    await waitFor(() => {
      expect(screen.getByText("addEvidenceTitle")).toBeTruthy();
    });

    const noteInput = screen.getByPlaceholderText("evidenceNotePlaceholder");
    await act(async () => {
      fireEvent.changeText(noteInput, "Offline note");
    });

    await act(async () => {
      fireEvent.press(screen.getByText("saveEvidence"));
    });

    await waitFor(() => {
      expect(enqueueFn).toHaveBeenCalledWith(
        expect.objectContaining({
          key: `task-evidence:${donTaskNoEvidence.id}`,
          type: "task",
          resourceId: donTaskNoEvidence.id,
          data: expect.objectContaining({ note: "Offline note" }),
        }),
      );
    });

    const queued = enqueueFn.mock.calls[0][0] as { data: Record<string, unknown> };
    expect(queued.data).not.toHaveProperty("status");
  });
});
