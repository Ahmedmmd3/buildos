/**
 * Evidence-log authorization test
 *
 * Verifies that GET /api/tasks/:id/evidence-log enforces the correct
 * access controls:
 *   - No token           → 401
 *   - Invalid token      → 401
 *   - contractor role    → 403
 *   - client role        → 403
 *   - supplier role      → 403
 *   - engineer, task not assigned to them → 403
 *   - engineer, own task → 200 (changedBy redacted to null)
 *   - admin, any task    → 200 (changedBy visible)
 *
 * Run: node artifacts/api-server/src/__tests__/evidence-log-auth.test.mjs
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

async function login(email, password = "demo1234") {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    redirect: "manual",
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${email}: ${res.status}`);
  }
  const { token } = await json(res);
  return token;
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

async function run() {
  console.log("Evidence-log authorization test\n");

  // ── 1. Obtain tokens for all demo roles ──────────────────────────────────
  console.log("1. Authenticating demo users...");
  const adminToken      = await login("admin@buildos.sa");
  const engineerToken   = await login("engineer@buildos.sa");
  const contractorToken = await login("contractor@buildos.sa");
  const clientToken     = await login("client@buildos.sa");
  const supplierToken   = await login("supplier@buildos.sa");
  console.log("  ✓ All demo tokens obtained");

  // Fetch the admin's name so we can verify changedBy is recorded correctly.
  const adminMeRes = await fetch(`${BASE}/api/auth/me`, { headers: authHeaders(adminToken) });
  const adminUser = await json(adminMeRes);
  const adminName = adminUser.name;
  assert(typeof adminName === "string" && adminName.length > 0, `Admin name: "${adminName}"`);

  // Fetch the engineer's name so we can assign tasks correctly.
  // The engineer user in seed data is "Eng. Sara Al Otaibi".
  const meRes = await fetch(`${BASE}/api/auth/me`, { headers: authHeaders(engineerToken) });
  const engineerUser = await json(meRes);
  const engineerName = engineerUser.name;
  assert(typeof engineerName === "string" && engineerName.length > 0, `Engineer name: "${engineerName}"`);

  // ── 2. Create a project + two tasks as admin ──────────────────────────────
  console.log("\n2. Setting up test project and tasks...");
  const projRes = await fetch(`${BASE}/api/projects`, {
    method: "POST",
    headers: authHeaders(adminToken),
    body: JSON.stringify({
      nameEn: "__test_evidence_auth_project__",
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

  // Task A — assigned to the engineer
  const taskARes = await fetch(`${BASE}/api/tasks`, {
    method: "POST",
    headers: authHeaders(adminToken),
    body: JSON.stringify({
      projectId,
      titleEn: "__test_evidence_auth_task_A__",
      titleAr: "__test__",
      status: "todo",
      assignee: engineerName,
    }),
  });
  assert(taskARes.ok, `Task A created (status ${taskARes.status})`);
  const taskA = await json(taskARes);
  const taskAId = taskA.id;

  // Task B — assigned to someone else
  const taskBRes = await fetch(`${BASE}/api/tasks`, {
    method: "POST",
    headers: authHeaders(adminToken),
    body: JSON.stringify({
      projectId,
      titleEn: "__test_evidence_auth_task_B__",
      titleAr: "__test__",
      status: "todo",
      assignee: "Eng. Khalid",
    }),
  });
  assert(taskBRes.ok, `Task B created (status ${taskBRes.status})`);
  const taskB = await json(taskBRes);
  const taskBId = taskB.id;

  // Patch both tasks so the evidence log has at least one entry each
  await fetch(`${BASE}/api/tasks/${taskAId}`, {
    method: "PATCH",
    headers: authHeaders(adminToken),
    body: JSON.stringify({ note: "Task A note from admin" }),
  });
  await fetch(`${BASE}/api/tasks/${taskBId}`, {
    method: "PATCH",
    headers: authHeaders(adminToken),
    body: JSON.stringify({ note: "Task B note from admin" }),
  });

  // ── 3. Unauthenticated requests → 401 ────────────────────────────────────
  console.log("\n3. Unauthenticated requests...");
  const noTokenRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`);
  assert(noTokenRes.status === 401, `No token → 401 (got ${noTokenRes.status})`);

  const badTokenRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: { Authorization: "Bearer this.is.not.valid" },
  });
  assert(badTokenRes.status === 401, `Invalid token → 401 (got ${badTokenRes.status})`);

  // ── 4. Wrong-role requests → 403 ─────────────────────────────────────────
  console.log("\n4. Wrong-role requests (contractor, client, supplier)...");

  const contractorRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: authHeaders(contractorToken),
  });
  assert(contractorRes.status === 403, `Contractor → 403 (got ${contractorRes.status})`);

  const clientRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: authHeaders(clientToken),
  });
  assert(clientRes.status === 403, `Client → 403 (got ${clientRes.status})`);

  const supplierRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: authHeaders(supplierToken),
  });
  assert(supplierRes.status === 403, `Supplier → 403 (got ${supplierRes.status})`);

  // ── 5. Engineer accessing a task not assigned to them → 403 ──────────────
  console.log("\n5. Engineer accessing unassigned task...");
  const engForbiddenRes = await fetch(`${BASE}/api/tasks/${taskBId}/evidence-log`, {
    headers: authHeaders(engineerToken),
  });
  assert(engForbiddenRes.status === 403, `Engineer on unassigned task → 403 (got ${engForbiddenRes.status})`);

  // ── 6. Engineer accessing their own task → 200, changedBy redacted ───────
  console.log("\n6. Engineer accessing own task...");
  const engOwnRes = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: authHeaders(engineerToken),
  });
  assert(engOwnRes.status === 200, `Engineer on own task → 200 (got ${engOwnRes.status})`);
  const engLog = await json(engOwnRes);
  assert(Array.isArray(engLog), "Engineer response is an array");
  assert(engLog.length >= 1, `Engineer log has at least 1 entry (got ${engLog.length})`);
  const allChangedByNull = engLog.every((e) => e.changedBy === null);
  assert(allChangedByNull, "All changedBy values are null for engineer (redacted)");

  // ── 7. Admin accessing any task → 200, changedBy present ─────────────────
  console.log("\n7. Admin accessing tasks...");
  const adminResA = await fetch(`${BASE}/api/tasks/${taskAId}/evidence-log`, {
    headers: authHeaders(adminToken),
  });
  assert(adminResA.status === 200, `Admin on task A → 200 (got ${adminResA.status})`);
  const adminLogA = await json(adminResA);
  assert(Array.isArray(adminLogA), "Admin response for task A is an array");
  assert(adminLogA.length >= 1, `Admin log for task A has at least 1 entry (got ${adminLogA.length})`);
  const adminHasChangedBy = adminLogA.some((e) => e.changedBy !== null && e.changedBy !== undefined);
  assert(adminHasChangedBy, "At least one entry has changedBy populated for admin");
  // Strict check: changedBy must equal the admin user's actual name (not just be truthy).
  // This would catch the original bug where req.session?.user?.name (undefined) was used
  // instead of req.user?.name, which would store null instead of the real name.
  const allChangedByAdmin = adminLogA.every((e) => e.changedBy === adminName);
  assert(allChangedByAdmin, `All changedBy values equal admin name "${adminName}" (not null or wrong name)`);

  const adminResB = await fetch(`${BASE}/api/tasks/${taskBId}/evidence-log`, {
    headers: authHeaders(adminToken),
  });
  assert(adminResB.status === 200, `Admin on task B → 200 (got ${adminResB.status})`);
  const adminLogB = await json(adminResB);
  assert(Array.isArray(adminLogB), "Admin response for task B is an array");
  assert(adminLogB.length >= 1, `Admin log for task B has at least 1 entry (got ${adminLogB.length})`);

  // ── 8. Cleanup ─────────────────────────────────────────────────────────────
  console.log("\n8. Cleaning up test data...");
  await fetch(`${BASE}/api/tasks/${taskAId}`, { method: "DELETE", headers: authHeaders(adminToken) });
  await fetch(`${BASE}/api/tasks/${taskBId}`, { method: "DELETE", headers: authHeaders(adminToken) });
  await fetch(`${BASE}/api/projects/${projectId}`, { method: "DELETE", headers: authHeaders(adminToken) });
  console.log("  Cleaned up project and tasks.");

  // ── Summary ────────────────────────────────────────────────────────────────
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
