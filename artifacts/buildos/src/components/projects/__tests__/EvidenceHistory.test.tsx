import React, { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EvidenceHistory } from "../EvidenceHistory";

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className }: { className?: string }) => (
    <div data-testid="skeleton" className={className} />
  ),
}));

vi.mock("lucide-react", () => ({
  History: () => <svg data-testid="icon-history" />,
  ChevronDown: () => <svg data-testid="icon-chevron-down" />,
  ChevronUp: () => <svg data-testid="icon-chevron-up" />,
  Clock: () => <svg data-testid="icon-clock" />,
  RefreshCw: ({ className }: { className?: string }) => (
    <svg data-testid="icon-refresh" className={className} />
  ),
}));

const t = (key: string) => key;
const lang = "en";
const TASK_ID = 42;

function makeResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

const ENTRIES = [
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

describe("EvidenceHistory", () => {
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders a toggle button and no panel initially", () => {
    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();
  });

  it("closes the panel and dispatches buildos:session-expired event on 401", async () => {
    fetchSpy.mockResolvedValue(makeResponse(401, null));

    const sessionExpiredHandler = vi.fn();
    window.addEventListener("buildos:session-expired", sessionExpiredHandler);

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(sessionExpiredHandler).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistoryEmpty")).not.toBeInTheDocument();
    expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();

    window.removeEventListener("buildos:session-expired", sessionExpiredHandler);
  });

  it("does not show in-panel session-expired error on 401 — only the global handler fires", async () => {
    fetchSpy.mockResolvedValue(makeResponse(401, null));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceRetry")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(`/api/tasks/${TASK_ID}/evidence-log`, {
      credentials: "include",
    });
  });

  it("shows generic error message on 403", async () => {
    fetchSpy.mockResolvedValue(makeResponse(403, null));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
  });

  it("shows generic error message on 500", async () => {
    fetchSpy.mockResolvedValue(makeResponse(500, null));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
  });

  it("shows generic error message on network failure", async () => {
    fetchSpy.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
  });

  it("renders log entries on 200 with data", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, ENTRIES));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(screen.getByText("evidenceFieldNote")).toBeInTheDocument();
    });

    expect(screen.getByText('"All done"')).toBeInTheDocument();
    expect(screen.getByText("[photo]")).toBeInTheDocument();
    expect(screen.getByText(/Alice/)).toBeInTheDocument();

    expect(screen.queryByText("evidenceHistoryEmpty")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
  });

  it("shows 'no edits' message on 200 with empty array", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
  });

  it("hides the panel when closed and shows it again when reopened", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, []));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
    });

    await userEvent.click(btn);
    expect(screen.queryByText("evidenceHistoryEmpty")).not.toBeInTheDocument();

    await userEvent.click(btn);
    expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
  });

  it("reuses cached data on reopen without a second fetch", async () => {
    const entries = [
      { id: 1, field: "note", newValue: "Cached entry", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Bob" },
    ];
    fetchSpy.mockResolvedValue(makeResponse(200, entries));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('"Cached entry"')).toBeInTheDocument();
    });

    await userEvent.click(btn);
    expect(screen.queryByText('"Cached entry"')).not.toBeInTheDocument();

    await userEvent.click(btn);
    expect(screen.getByText('"Cached entry"')).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("shows skeleton while a slow fetch is still pending", async () => {
    let resolveSlowFetch!: (v: Response) => void;
    const slowFetch = new Promise<Response>((res) => { resolveSlowFetch = res; });
    fetchSpy.mockReturnValueOnce(slowFetch);

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const btn = screen.getByRole("button");

    await userEvent.click(btn);

    expect(screen.getByTestId("skeleton")).toBeInTheDocument();
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();

    resolveSlowFetch(makeResponse(200, []));
    await waitFor(() => {
      expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();
    });
  });

  it("removes skeleton and shows error after the fetch rejects", async () => {
    let rejectSlowFetch!: (e: unknown) => void;
    const slowFetch = new Promise<Response>((_, rej) => { rejectSlowFetch = rej; });
    fetchSpy.mockReturnValueOnce(slowFetch);

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByTestId("skeleton")).toBeInTheDocument();

    rejectSlowFetch(new TypeError("Network timeout"));

    await waitFor(() => {
      expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();
    });
    expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
  });

  it("triggers a fresh fetch when the panel is reopened after an error", async () => {
    fetchSpy.mockRejectedValueOnce(new TypeError("offline"));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    await userEvent.click(btn);
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();

    fetchSpy.mockResolvedValueOnce(makeResponse(200, []));
    await userEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("does not fire a second fetch when toggling while a fetch is in progress", async () => {
    let resolveFirst!: (v: Response) => void;
    const firstFetch = new Promise<Response>((res) => { resolveFirst = res; });
    fetchSpy.mockReturnValueOnce(firstFetch);

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    expect(screen.getByTestId("skeleton")).toBeInTheDocument();

    await userEvent.click(btn);
    await userEvent.click(btn);

    resolveFirst(makeResponse(200, []));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("shows Retry button alongside generic error message on fetch failure", async () => {
    fetchSpy.mockResolvedValue(makeResponse(500, null));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: "evidenceRetry" })).toBeInTheDocument();
  });

  it("clears fetch error and shows entries when retry succeeds (500 then 200)", async () => {
    const entries = [
      {
        id: 2,
        field: "photoUrl",
        newValue: "https://example.com/photo.jpg",
        changedAt: "2026-06-02T12:00:00.000Z",
        changedBy: null,
      },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(500, null))
      .mockResolvedValueOnce(makeResponse(200, entries));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "evidenceRetry" }));

    await waitFor(() => {
      expect(screen.getByText("[photo]")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(screen.queryByText("evidenceHistorySessionExpired")).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("re-fetches when lastUpdatedAt changes while the panel is open", async () => {
    const firstEntries = [
      { id: 1, field: "note", newValue: "Initial note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Alice" },
    ];
    const secondEntries = [
      { id: 1, field: "note", newValue: "Initial note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Alice" },
      { id: 2, field: "note", newValue: "Updated note", changedAt: "2026-06-02T11:00:00.000Z", changedBy: "Alice" },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, firstEntries))
      .mockResolvedValueOnce(makeResponse(200, secondEntries));

    const { rerender } = render(
      <EvidenceHistory taskId={TASK_ID} lastUpdatedAt="2026-06-01T10:00:00.000Z" t={t} lang={lang} />,
    );
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('"Initial note"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    rerender(
      <EvidenceHistory taskId={TASK_ID} lastUpdatedAt="2026-06-02T11:00:00.000Z" t={t} lang={lang} />,
    );

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
    await waitFor(() => {
      expect(screen.getByText('"Updated note"')).toBeInTheDocument();
    });
  });

  it("invalidates cache when lastUpdatedAt changes while the panel is closed, re-fetches on next open", async () => {
    const firstEntries = [
      { id: 1, field: "note", newValue: "Old note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Bob" },
    ];
    const secondEntries = [
      { id: 1, field: "note", newValue: "Old note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Bob" },
      { id: 2, field: "note", newValue: "New note", changedAt: "2026-06-03T09:00:00.000Z", changedBy: "Bob" },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, firstEntries))
      .mockResolvedValueOnce(makeResponse(200, secondEntries));

    const { rerender } = render(
      <EvidenceHistory taskId={TASK_ID} lastUpdatedAt="2026-06-01T10:00:00.000Z" t={t} lang={lang} />,
    );
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('"Old note"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(btn);
    expect(screen.queryByText('"Old note"')).not.toBeInTheDocument();

    rerender(
      <EvidenceHistory taskId={TASK_ID} lastUpdatedAt="2026-06-03T09:00:00.000Z" t={t} lang={lang} />,
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('"New note"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("shows skeleton immediately when taskId changes while panel is open (no stale entries)", async () => {
    const firstEntries = [
      { id: 1, field: "note", newValue: "Task A note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Alice" },
    ];
    let resolveSecondFetch!: (v: Response) => void;
    const secondFetch = new Promise<Response>((res) => { resolveSecondFetch = res; });

    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, firstEntries))
      .mockReturnValueOnce(secondFetch);

    const { rerender } = render(
      <EvidenceHistory taskId={1} t={t} lang={lang} />,
    );
    const btn = screen.getByRole("button");

    await userEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('"Task A note"')).toBeInTheDocument();
    });

    rerender(<EvidenceHistory taskId={2} t={t} lang={lang} />);

    expect(screen.queryByText('"Task A note"')).not.toBeInTheDocument();
    expect(screen.getByTestId("skeleton")).toBeInTheDocument();

    resolveSecondFetch(makeResponse(200, []));
    await waitFor(() => {
      expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();
    });
    expect(screen.getByText("evidenceHistoryEmpty")).toBeInTheDocument();
  });

  it("re-fetches when panel is reopened after a non-auth error (toggle guard)", async () => {
    const entries = [
      {
        id: 3,
        field: "note",
        newValue: "Completed",
        changedAt: "2026-06-03T09:00:00.000Z",
        changedBy: "Bob",
      },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(500, null))
      .mockResolvedValueOnce(makeResponse(200, entries));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const toggleBtn = screen.getByRole("button", { name: /evidenceEditHistory/i });

    await userEvent.click(toggleBtn);
    await waitFor(() => {
      expect(screen.getByText("evidenceHistoryError")).toBeInTheDocument();
    });

    await userEvent.click(toggleBtn);
    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();

    await userEvent.click(toggleBtn);
    await waitFor(() => {
      expect(screen.getByText("evidenceFieldNote")).toBeInTheDocument();
    });

    expect(screen.queryByText("evidenceHistoryError")).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("re-fetches when cacheKey changes after a successful load", async () => {
    const firstEntries = [
      { id: 1, field: "note", newValue: "Old note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Alice" },
    ];
    const secondEntries = [
      { id: 1, field: "note", newValue: "Old note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Alice" },
      { id: 2, field: "note", newValue: "Updated note", changedAt: "2026-06-02T09:00:00.000Z", changedBy: "Alice" },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, firstEntries))
      .mockResolvedValueOnce(makeResponse(200, secondEntries));

    function Wrapper() {
      const [cacheKey, setCacheKey] = React.useState("2026-06-01T10:00:00.000Z");
      return (
        <>
          <button data-testid="update-key" onClick={() => setCacheKey("2026-06-02T09:00:00.000Z")}>
            update
          </button>
          <EvidenceHistory taskId={TASK_ID} t={t} lang={lang} cacheKey={cacheKey} />
        </>
      );
    }

    render(<Wrapper />);
    const historyBtn = screen.getAllByRole("button").find((b) => !b.dataset.testid)!;

    await userEvent.click(historyBtn);
    await waitFor(() => {
      expect(screen.getByText('"Old note"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId("update-key"));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(screen.getByText('"Updated note"')).toBeInTheDocument();
    });
  });

  it("does not re-fetch when cacheKey stays the same across rerenders", async () => {
    const entries = [
      { id: 1, field: "note", newValue: "Stable note", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Bob" },
    ];
    fetchSpy.mockResolvedValue(makeResponse(200, entries));

    function Wrapper() {
      const [count, setCount] = React.useState(0);
      return (
        <>
          <button data-testid="rerender" onClick={() => setCount((c) => c + 1)}>
            rerender {count}
          </button>
          <EvidenceHistory taskId={TASK_ID} t={t} lang={lang} cacheKey="2026-06-01T10:00:00.000Z" />
        </>
      );
    }

    render(<Wrapper />);
    const historyBtn = screen.getAllByRole("button").find((b) => b.dataset.testid !== "rerender")!;

    await userEvent.click(historyBtn);
    await waitFor(() => {
      expect(screen.getByText('"Stable note"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId("rerender"));
    await userEvent.click(screen.getByTestId("rerender"));

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('"Stable note"')).toBeInTheDocument();
  });

  it("re-fetches when cacheKey changes while panel is open", async () => {
    const firstEntries = [
      { id: 1, field: "note", newValue: "Before edit", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Carol" },
    ];
    const secondEntries = [
      { id: 1, field: "note", newValue: "Before edit", changedAt: "2026-06-01T10:00:00.000Z", changedBy: "Carol" },
      { id: 2, field: "note", newValue: "After edit", changedAt: "2026-06-03T11:00:00.000Z", changedBy: "Carol" },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, firstEntries))
      .mockResolvedValueOnce(makeResponse(200, secondEntries));

    function Wrapper() {
      const [cacheKey, setCacheKey] = React.useState("key-1");
      return (
        <>
          <button data-testid="update-key" onClick={() => setCacheKey("key-2")}>
            update
          </button>
          <EvidenceHistory taskId={TASK_ID} t={t} lang={lang} cacheKey={cacheKey} />
        </>
      );
    }

    render(<Wrapper />);
    const historyBtn = screen.getAllByRole("button").find((b) => b.dataset.testid !== "update-key")!;

    await userEvent.click(historyBtn);
    await waitFor(() => {
      expect(screen.getByText('"Before edit"')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId("update-key"));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(screen.getByText('"After edit"')).toBeInTheDocument();
    });
  });

  it("shows a refresh button after a successful load", async () => {
    fetchSpy.mockResolvedValue(makeResponse(200, ENTRIES));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => {
      expect(screen.getByTestId("refresh-button")).toBeInTheDocument();
    });
  });

  it("manual refresh button re-fetches and updates the log", async () => {
    const updatedEntries = [
      {
        id: 3,
        field: "note",
        newValue: "Updated note",
        changedAt: "2026-06-03T10:00:00.000Z",
        changedBy: "Bob",
      },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, ENTRIES))
      .mockResolvedValueOnce(makeResponse(200, updatedEntries));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    await userEvent.click(screen.getByRole("button", { name: /evidenceEditHistory/i }));

    await waitFor(() => expect(screen.getByText('"All done"')).toBeInTheDocument());

    await userEvent.click(screen.getByTestId("refresh-button"));

    await waitFor(() => expect(screen.getByText('"Updated note"')).toBeInTheDocument());
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('"All done"')).not.toBeInTheDocument();
  });

  it("does not re-fetch when panel is re-opened within the TTL window (< 60s)", async () => {
    const BASE_TIME = 1_000_000;
    const nowSpy = vi.spyOn(Date, "now");
    nowSpy.mockReturnValue(BASE_TIME);

    fetchSpy.mockResolvedValue(makeResponse(200, ENTRIES));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const toggleBtn = screen.getByRole("button", { name: /evidenceEditHistory/i });

    await userEvent.click(toggleBtn);
    await waitFor(() => expect(screen.getByText('"All done"')).toBeInTheDocument());

    await userEvent.click(toggleBtn);

    nowSpy.mockReturnValue(BASE_TIME + 30_000);

    await userEvent.click(toggleBtn);
    await waitFor(() => expect(screen.getByText('"All done"')).toBeInTheDocument());

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("re-fetches in the background when panel is re-opened after TTL expires (> 60s)", async () => {
    const BASE_TIME = 1_000_000;
    const nowSpy = vi.spyOn(Date, "now");
    nowSpy.mockReturnValue(BASE_TIME);

    const updatedEntries = [
      {
        id: 3,
        field: "note",
        newValue: "Stale gone",
        changedAt: "2026-06-04T10:00:00.000Z",
        changedBy: "Eve",
      },
    ];
    fetchSpy
      .mockResolvedValueOnce(makeResponse(200, ENTRIES))
      .mockResolvedValueOnce(makeResponse(200, updatedEntries));

    render(<EvidenceHistory taskId={TASK_ID} t={t} lang={lang} />);
    const toggleBtn = screen.getByRole("button", { name: /evidenceEditHistory/i });

    await userEvent.click(toggleBtn);
    await waitFor(() => expect(screen.getByText('"All done"')).toBeInTheDocument());

    await userEvent.click(toggleBtn);

    nowSpy.mockReturnValue(BASE_TIME + 61_000);

    await userEvent.click(toggleBtn);

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByText('"Stale gone"')).toBeInTheDocument());
    expect(screen.queryByText('"All done"')).not.toBeInTheDocument();
  });
});
