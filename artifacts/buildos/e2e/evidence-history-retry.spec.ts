import { test, expect, request as playwrightRequest } from "@playwright/test";

/**
 * End-to-end test for the EvidenceHistory retry button.
 *
 * Pre-condition: task id=11 ("Pour foundation - Tower A", status=done)
 * belongs to project id=11 ("Riyadh Marina Towers"), which is the second
 * project card on the /app/projects kanban board (index 1).
 *
 * The test:
 * 1. Ensures task 11 has a note (via direct API call) so the "Edit History"
 *    toggle appears.
 * 2. Logs in as admin (who can read all evidence logs without restriction).
 * 3. Opens the Riyadh Marina Towers task sheet.
 * 4. Intercepts /api/tasks/:id/evidence-log to simulate a network failure.
 * 5. Clicks "Edit History" — verifies error message and Retry button appear.
 * 6. Removes the intercept so the next request succeeds.
 * 7. Clicks Retry — waits for the successful API response, then verifies the
 *    error/Retry are gone and the history panel shows its success state.
 */

const ADMIN_EMAIL = "admin@buildos.sa";
const ADMIN_PASSWORD = "demo1234";
const EVIDENCE_TASK_ID = 11;

const API_BASE =
  process.env.API_BASE_URL ??
  `http://localhost:${process.env.API_PORT ?? 8080}`;

test.describe("EvidenceHistory retry button", () => {
  test.beforeAll(async () => {
    const ctx = await playwrightRequest.newContext({ baseURL: API_BASE });

    const login = await ctx.post("/api/auth/login", {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(login.ok(), `Admin login failed: ${login.status()}`).toBeTruthy();

    const patch = await ctx.patch(`/api/tasks/${EVIDENCE_TASK_ID}`, {
      data: {
        note: "Foundation pour complete — all sections passed inspection",
      },
    });
    expect(
      patch.ok(),
      `Task note patch failed: ${patch.status()}`
    ).toBeTruthy();

    await ctx.dispose();
  });

  test(
    "shows error and Retry button on network failure, then loads history after Retry",
    async ({ page }) => {
      await page.goto("/login", { waitUntil: "domcontentloaded" });

      await expect(page.locator("#email")).toBeVisible({ timeout: 15_000 });
      await page.locator("#email").fill(ADMIN_EMAIL);
      await page.locator("#password").fill(ADMIN_PASSWORD);
      await page.getByRole("button", { name: /sign.?in|login|دخول/i }).click();
      await page.waitForURL(/\/app/, { timeout: 15_000 });

      await page.goto("/app/projects", { waitUntil: "domcontentloaded" });

      // Riyadh Marina Towers is the 2nd project card (index 1) in the kanban.
      // Task 11 (done, has evidence note) lives in this project.
      const viewTasksBtn = page
        .getByRole("button", { name: /view tasks|عرض المهام/i })
        .nth(1);
      await expect(viewTasksBtn).toBeVisible({ timeout: 10_000 });
      await viewTasksBtn.click();

      // The "Edit History" toggle appears for done tasks that have evidence.
      const historyToggle = page
        .getByRole("button", { name: /edit history|سجل التعديلات/i })
        .first();
      await expect(historyToggle).toBeVisible({ timeout: 15_000 });

      // Intercept the evidence-log endpoint to simulate a network failure.
      await page.route("**/api/tasks/*/evidence-log", (route) =>
        route.abort()
      );

      await historyToggle.click();

      // Error message and Retry button must appear in the history panel.
      const errorMsg = page.locator("p.italic.text-destructive").first();
      await expect(errorMsg).toBeVisible({ timeout: 8_000 });

      const retryBtn = page.getByRole("button", {
        name: /retry|إعادة المحاولة/i,
      });
      await expect(retryBtn).toBeVisible();

      // Remove the intercept so the next request succeeds normally, then click
      // Retry. Capture the API response to assert it is successful (HTTP 2xx).
      await page.unroute("**/api/tasks/*/evidence-log");

      const [retryResponse] = await Promise.all([
        page.waitForResponse(
          (resp) =>
            resp.url().includes("/api/tasks/") &&
            resp.url().includes("/evidence-log"),
          { timeout: 8_000 }
        ),
        retryBtn.click(),
      ]);

      expect(
        retryResponse.ok(),
        `Expected evidence-log retry to succeed but got ${retryResponse.status()}`
      ).toBeTruthy();

      // After a successful retry the error message and Retry button must be gone.
      await expect(errorMsg).not.toBeVisible({ timeout: 5_000 });
      await expect(retryBtn).not.toBeVisible();

      // The history panel must show its success state: either the empty-state
      // message or at least one history entry card. Both are scoped within the
      // EvidenceHistory panel container (div.mt-2).
      const historyPanel = page.locator("div.mt-2.space-y-2").last();
      const emptyStateMsg = historyPanel.getByText(
        /No edits recorded|لا توجد تعديلات مسجلة/
      );
      const historyEntryCard = historyPanel.locator(
        "div.rounded-md.px-3.py-2"
      );
      await expect(emptyStateMsg.or(historyEntryCard.first())).toBeVisible({
        timeout: 5_000,
      });
    }
  );
});
