import { test, expect, type Page } from "@playwright/test";

/**
 * E2E: History panel reflects a note edit without a page reload
 *
 * Verifies the full round-trip:
 *   1. Admin PATCHes a task note → API stamps noteUpdatedAt + inserts evidence-log row
 *   2. User closes and reopens the task sheet → React Query refetches stale useListProjectTasks
 *   3. EvidenceHistory detects the new noteUpdatedAt prop → auto-refetches evidence-log
 *   4. History panel shows the new entry — no F5 or browser refresh involved
 *
 * Test data: Task 11 ("Pour foundation - Tower A"), status=done, project 11 ("Riyadh Marina Towers")
 * Admin credentials: admin@buildos.sa / demo1234
 */

const BASE = "http://localhost:80";
const TASK_ID = 11;
// Use unique timestamps so repeated runs don't collide with leftover DB rows
const RUN = Date.now();
const NOTE_A = `HIST-A-${RUN}`;
const NOTE_B = `HIST-B-${RUN}`;

/**
 * Patch a task note via the browser's request context so that the
 * authenticated session cookie is automatically included.
 * (page.request shares cookies with the browser context.)
 */
async function patchNote(page: Page, note: string): Promise<void> {
  const res = await page.request.patch(`${BASE}/api/tasks/${TASK_ID}`, {
    data: { note },
    headers: { "Content-Type": "application/json" },
  });
  expect(res.ok(), `PATCH /api/tasks/${TASK_ID} failed: ${res.status()}`).toBeTruthy();
  const body = await res.json();
  expect(body.id).toBe(TASK_ID);
}

test.describe("History panel auto-update after note PATCH", () => {
  test("shows new log entry after note is patched, without page reload", async ({ page }) => {

    // ── Step 1: Set language to English, then login ───────────────────────
    // The app reads localStorage("buildos_lang") on mount. Set it before
    // navigating so all text-based selectors work without language ambiguity.
    await page.goto(`${BASE}/login`);
    await page.evaluate(() => localStorage.setItem("buildos_lang", "en"));

    await page.locator('input[type="email"]').fill("admin@buildos.sa");
    await page.locator('input[type="password"]').fill("demo1234");
    await page.locator('button[type="submit"]').click();
    // Port 80 is omitted by browsers so match by path pattern, not full URL
    await page.waitForURL(/\/app$/, { timeout: 10_000 });

    // ── Step 2: PATCH NOTE_A (creates first evidence-log entry) ──────────
    await patchNote(page, NOTE_A);

    // ── Step 3: Navigate to /app/projects; switch to list view ──────────
    await page.goto(`${BASE}/app/projects`);

    // Switch to list view so we can easily scope to the correct project card
    const listViewBtn = page.getByRole("button", { name: /^List$/ });
    await expect(listViewBtn).toBeVisible({ timeout: 10_000 });
    await listViewBtn.click();

    // Wait for the Riyadh Marina Towers card to appear in list view
    await expect(page.getByText("Riyadh Marina Towers")).toBeVisible({ timeout: 10_000 });

    // ── Step 4: Click "View Tasks" on the Riyadh Marina Towers card ──────
    // Scope the button to the card that contains the project name to avoid
    // accidentally clicking the wrong card's button.
    // Filter to divs whose visible text starts with the project name, then
    // grab the unique "View Tasks" button within that subtree. Because
    // multiple nested wrappers pass the hasText filter, the button locator
    // resolves to the same physical element N times — .first() deduplicates.
    const riyadhCard = page.locator("div").filter({ hasText: /^Riyadh Marina Towers/ });
    const viewTasksBtn = riyadhCard.getByRole("button", { name: /view tasks/i }).first();
    await expect(viewTasksBtn).toBeVisible({ timeout: 5_000 });
    await viewTasksBtn.click();

    // ── Step 5: Wait for the sheet and confirm NOTE_A is displayed ───────
    // The done task with a note will show a "Field Note" section
    await expect(page.getByText("Pour foundation - Tower A")).toBeVisible({ timeout: 10_000 });
    // NOTE_A may appear in both the field-note <p> and (once history is open)
    // the EvidenceHistory <span>, so always use .first() to avoid strict mode.
    await expect(page.getByText(NOTE_A, { exact: false }).first()).toBeVisible({ timeout: 5_000 });

    // ── Step 6: Expand the history panel ─────────────────────────────────
    const historyToggle = page.getByRole("button", { name: /edit history/i }).first();
    await expect(historyToggle).toBeVisible({ timeout: 5_000 });
    await historyToggle.click();

    // First entry (NOTE_A) must be visible in history; NOTE_B must NOT exist yet
    await expect(page.getByText(NOTE_A, { exact: false }).first()).toBeVisible({ timeout: 5_000 });
    await expect(page.getByText(NOTE_B, { exact: false }).first()).not.toBeVisible();

    // ── Step 7: PATCH NOTE_B — do NOT reload or navigate ─────────────────
    await patchNote(page, NOTE_B);

    // ── Step 8: Close the sheet (Escape key) — this is NOT a page refresh ─
    await page.keyboard.press("Escape");

    // Wait for sheet to close (the task title disappears from the sheet panel)
    await page.waitForTimeout(500);

    // ── Step 9: Reopen the sheet ──────────────────────────────────────────
    // When sheet opens, `enabled: open` transitions false→true, so
    // useListProjectTasks refetches stale data, picking up the new noteUpdatedAt.
    await viewTasksBtn.click();

    // NOTE_B is now the current note in the field-note section
    await expect(page.getByText(NOTE_B, { exact: false }).first()).toBeVisible({ timeout: 10_000 });

    // ── Step 10: Expand history panel again ───────────────────────────────
    const historyToggle2 = page.getByRole("button", { name: /edit history/i }).first();
    await expect(historyToggle2).toBeVisible({ timeout: 5_000 });
    await historyToggle2.click();

    // ── Step 11: VERIFY both entries are present ──────────────────────────
    // NOTE_A — the first edit (still in log). At this point it only lives in
    // EvidenceHistory (NOTE_B replaced it as the current note), so a single
    // element matches — no need for .first().
    await expect(page.getByText(NOTE_A, { exact: false }).first()).toBeVisible({ timeout: 8_000 });
    // NOTE_B — appears both in the field-note <p> AND in the EvidenceHistory
    // <span> (quoted). Both being visible proves auto-propagation worked.
    // .first() satisfies strict mode while still asserting the text is present.
    await expect(page.getByText(NOTE_B, { exact: false }).first()).toBeVisible({ timeout: 8_000 });

    // There should be exactly 2 log entries in the history panel
    // (the muted/rounded card wrappers from EvidenceHistory)
    const logEntries = page.locator(".rounded-md.bg-muted\\/40");
    await expect(logEntries).toHaveCount(2, { timeout: 5_000 });
  });
});
