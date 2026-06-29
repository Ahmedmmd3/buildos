/**
 * Evidence-log test
 *
 * Verifies that noteUpdatedAt / photoUpdatedAt are stamped on PATCH, that
 * task_evidence_log rows are inserted (or not) correctly, and that
 * GET /tasks/:id/evidence-log returns entries in descending order.
 *
 * Run: node artifacts/api-server/src/__tests__/evidence-log.test.mjs
 */

const BASE = process.env.API_BASE_URL ?? "http://localhost:3000";

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ ${message}`);
    failed++;
  }
}

async function json(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  console.log("Evidence-log test\n");

  // ── 1. Authenticate as admin ──────────────────────────────────────────────
  console.log("1. Authenticating as admin...");
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@buildos.sa", password: "demo1234" }),
    redirect: "manual",
  });
  assert(loginRes.ok, `Login succeeds (status ${loginRes.status})`);
  const { token } = await json(loginRes);
  assert(typeof token === "string" && token.length > 0, "Received session token");
  const auth = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  // ── 2. Create a temporary project + task ─────────────────────────────────
  console.log("\n2. Creating test project and task...");
  const projRes = await fetch(`${BASE}/api/projects`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({
      nameEn: "__test_evidence_log_project__",
      nameAr: "__test__",
      status: "planning",
      budget: 0,
      clientName: "__test_client__",
      location: "__test_location__",
    }),
  });
  assert(projRes.ok, `Project created (status ${projRes.status})`);
  const project = await json(projRes);
  const projectId = project.id;
  assert(typeof projectId === "number", `Project has id: ${projectId}`);

  const taskRes = await fetch(`${BASE}/api/tasks`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({
      projectId,
      titleEn: "__test_evidence_log_task__",
      titleAr: "__test__",
      status: "todo",
    }),
  });
  assert(taskRes.ok, `Task created (status ${taskRes.status})`);
  const task = await json(taskRes);
  const taskId = task.id;
  assert(typeof taskId === "number", `Task has id: ${taskId}`);

  // ── 3. PATCH with a note change: noteUpdatedAt must be set ───────────────
  console.log("\n3. PATCH with note change — expect noteUpdatedAt stamped...");
  const noteValue = "Steel frame inspection complete";
  const patch1Res = await fetch(`${BASE}/api/tasks/${taskId}`, {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({ note: noteValue }),
  });
  assert(patch1Res.ok, `PATCH succeeds (status ${patch1Res.status})`);
  const patch1 = await json(patch1Res);
  assert(patch1.note === noteValue, `note is returned: "${patch1.note}"`);
  assert(
    typeof patch1.noteUpdatedAt === "string" && patch1.noteUpdatedAt.length > 0,
    `noteUpdatedAt is a non-empty string: "${patch1.noteUpdatedAt}"`
  );
  assert(
    patch1.photoUpdatedAt === null || patch1.photoUpdatedAt === undefined,
    "photoUpdatedAt is not set when only note changed"
  );

  // ── 4. PATCH with a photoUrl change: photoUpdatedAt must be set ──────────
  console.log("\n4. PATCH with photoUrl change — expect photoUpdatedAt stamped...");
  // Brief pause so changedAt values are distinguishably ordered
  await sleep(20);
  const photoValue = "https://cdn.example.com/evidence/img-xyz.jpg";
  const patch2Res = await fetch(`${BASE}/api/tasks/${taskId}`, {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({ photoUrl: photoValue }),
  });
  assert(patch2Res.ok, `PATCH succeeds (status ${patch2Res.status})`);
  const patch2 = await json(patch2Res);
  assert(patch2.photoUrl === photoValue, `photoUrl is returned: "${patch2.photoUrl}"`);
  assert(
    typeof patch2.photoUpdatedAt === "string" && patch2.photoUpdatedAt.length > 0,
    `photoUpdatedAt is a non-empty string: "${patch2.photoUpdatedAt}"`
  );

  // ── 5. GET evidence-log: descending order, 2 entries so far ─────────────
  console.log("\n5. GET /tasks/:id/evidence-log — expect 2 entries in descending order...");
  const logRes = await fetch(`${BASE}/api/tasks/${taskId}/evidence-log`, {
    headers: auth,
  });
  assert(logRes.ok, `GET evidence-log succeeds (status ${logRes.status})`);
  const log = await json(logRes);
  assert(Array.isArray(log), "Response is an array");
  assert(log.length === 2, `Log has 2 entries (got ${log.length})`);

  // Most-recent entry should be photoUrl, older one should be note
  if (log.length === 2) {
    assert(log[0].field === "photoUrl", `First entry (most recent) is photoUrl, got: "${log[0].field}"`);
    assert(log[1].field === "note", `Second entry (older) is note, got: "${log[1].field}"`);

    // Verify descending order by changedAt timestamps
    const first = new Date(log[0].changedAt).getTime();
    const second = new Date(log[1].changedAt).getTime();
    assert(first >= second, `changedAt is descending: ${log[0].changedAt} >= ${log[1].changedAt}`);

    // Verify old/new values are recorded correctly
    assert(log[1].oldValue === null, `note log: oldValue is null (was unset)`);
    assert(log[1].newValue === noteValue, `note log: newValue matches note`);
    assert(log[0].oldValue === null, `photoUrl log: oldValue is null (was unset)`);
    assert(log[0].newValue === photoValue, `photoUrl log: newValue matches photoUrl`);
  }

  // ── 6. PATCH with unchanged values: no new log entry ────────────────────
  console.log("\n6. PATCH with same note + photoUrl — no new log entry expected...");
  const patch3Res = await fetch(`${BASE}/api/tasks/${taskId}`, {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({ note: noteValue, photoUrl: photoValue }),
  });
  assert(patch3Res.ok, `PATCH succeeds (status ${patch3Res.status})`);

  const logRes2 = await fetch(`${BASE}/api/tasks/${taskId}/evidence-log`, {
    headers: auth,
  });
  assert(logRes2.ok, `GET evidence-log succeeds after unchanged PATCH`);
  const log2 = await json(logRes2);
  assert(Array.isArray(log2), "Response is still an array");
  assert(
    log2.length === 2,
    `Log still has 2 entries (no new entry for unchanged values), got ${log2.length}`
  );

  // ── 7. Cleanup ────────────────────────────────────────────────────────────
  console.log("\n7. Cleaning up test data...");
  await fetch(`${BASE}/api/tasks/${taskId}`, { method: "DELETE", headers: auth });
  await fetch(`${BASE}/api/projects/${projectId}`, { method: "DELETE", headers: auth });
  console.log("  Cleaned up project and task.");

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log(`\n${"─".repeat(40)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("\nUnhandled error:", err.message);
  process.exit(1);
});
