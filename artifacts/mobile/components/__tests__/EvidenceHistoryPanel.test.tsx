/**
 * Tests for EvidenceHistoryPanel (mobile).
 *
 * Mirrors the same error-scenario coverage as the web EvidenceHistory tests:
 *  1. 401 response  → session-expired message shown
 *  2. 403 response  → generic error message shown
 *  3. 500 response  → generic error message shown
 *  4. Network error → generic error message shown
 *  5. 200 with data → log entries rendered
 *  6. 200 empty []  → "no edits" message shown
 *
 * fetch is mocked via jest.spyOn(global, "fetch") so no real server is needed.
 * Pattern mirrors app/projects/__tests__/[id].test.tsx: await render(), then screen.
 */

import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { EvidenceHistoryPanel } from "../EvidenceHistoryPanel";

jest.mock("@expo/vector-icons", () => ({
  Feather: "Feather",
}));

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

const t = (key: string) => key;
const BASE_URL = "https://test.example.com";
const TOKEN = "test-token";
const TASK_ID = 42;

function makeResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

async function renderPanel() {
  await render(
    <EvidenceHistoryPanel
      taskId={TASK_ID}
      token={TOKEN}
      baseUrl={BASE_URL}
      t={t as (key: never) => string}
      language="en"
      colors={mockColors as never}
    />,
  );
}

describe("EvidenceHistoryPanel", () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    fetchSpy = jest.spyOn(global, "fetch").mockResolvedValue(
      makeResponse(200, []),
    );
  });

  afterEach(() => {
    fetchSpy.mockRestore();
    jest.clearAllMocks();
  });

  it("renders the toggle button and no entries initially", async () => {
    await renderPanel();

    expect(screen.getByTestId("evidence-history-toggle")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-empty")).toBeNull();
    expect(screen.queryByTestId("evidence-history-error")).toBeNull();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("sends Authorization header with the token", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      `${BASE_URL}/api/tasks/${TASK_ID}/evidence-log`,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: `Bearer ${TOKEN}` }),
      }),
    );
  });

  it("shows session-expired message on 401", async () => {
    fetchSpy.mockResolvedValue(makeResponse(401, null));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-session-expired")).toBeTruthy();
    });

    expect(screen.getByText("evidenceHistorySessionExpired")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-error")).toBeNull();
  });

  it("shows generic error message on 403", async () => {
    fetchSpy.mockResolvedValue(makeResponse(403, null));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-error")).toBeTruthy();
    });

    expect(screen.getByText("evidenceHistoryError")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("shows generic error message on 500", async () => {
    fetchSpy.mockResolvedValue(makeResponse(500, null));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-error")).toBeTruthy();
    });

    expect(screen.getByText("evidenceHistoryError")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("shows generic error message on network failure", async () => {
    fetchSpy.mockRejectedValue(new TypeError("Network request failed"));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-error")).toBeTruthy();
    });

    expect(screen.getByText("evidenceHistoryError")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("shows 'no edits' message on 200 with empty array", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    expect(screen.getByText("evidenceHistoryEmpty")).toBeTruthy();
    expect(screen.queryByTestId("evidence-history-error")).toBeNull();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("renders log entries on 200 with data", async () => {
    const entries = [
      {
        id: 1,
        field: "note",
        newValue: "All done",
        changedAt: "2026-06-01T10:00:00.000Z",
        changedBy: "Alice",
      },
      {
        id: 2,
        field: "photoUrl",
        newValue: "https://example.com/photo.jpg",
        changedAt: "2026-06-02T12:00:00.000Z",
        changedBy: null,
      },
    ];
    fetchSpy.mockResolvedValue(makeResponse(200, entries));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-entry-1")).toBeTruthy();
    });

    expect(screen.getByTestId("evidence-history-entry-2")).toBeTruthy();
    expect(screen.getByText(/evidenceFieldNote/)).toBeTruthy();
    expect(screen.getByText(/"All done"/)).toBeTruthy();
    expect(screen.getByText(/\[photo\]/)).toBeTruthy();
    expect(screen.getByText(/Alice/)).toBeTruthy();

    expect(screen.queryByTestId("evidence-history-empty")).toBeNull();
    expect(screen.queryByTestId("evidence-history-error")).toBeNull();
    expect(screen.queryByTestId("evidence-history-session-expired")).toBeNull();
  });

  it("does not re-fetch when toggling closed and open again after a successful load", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("shows a refresh button when data is loaded", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    expect(screen.getByTestId("evidence-history-refresh")).toBeTruthy();
  });

  it("manual refresh button triggers a background re-fetch", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-refresh"));
    });

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
  });

  it("shows retry button on error and re-fetches when pressed", async () => {
    fetchSpy.mockResolvedValue(makeResponse(500, null));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-error")).toBeTruthy();
    });

    expect(screen.getByTestId("evidence-history-retry")).toBeTruthy();

    fetchSpy.mockResolvedValue(makeResponse(200, []));

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-retry"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("evidence-history-error")).toBeNull();
  });

  it("does not call fetch a second time when refresh button is pressed while a fetch is already in flight", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-refresh")).toBeTruthy();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    let resolveSecondFetch!: (value: Response) => void;
    const neverResolvedFetch = new Promise<Response>((resolve) => {
      resolveSecondFetch = resolve;
    });
    fetchSpy.mockReturnValueOnce(neverResolvedFetch);

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-refresh"));
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-refresh"));
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);

    resolveSecondFetch(makeResponse(200, []));
  });

  it("re-fetches in the background when re-opened after 60 s", async () => {
    jest.useFakeTimers();
    fetchSpy.mockResolvedValue(makeResponse(200, []));
    await renderPanel();

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(screen.getByTestId("evidence-history-empty")).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    jest.advanceTimersByTime(61_000);

    await act(async () => {
      fireEvent.press(screen.getByTestId("evidence-history-toggle"));
    });

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    jest.useRealTimers();
  });
});
