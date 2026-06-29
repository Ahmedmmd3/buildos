/**
 * Evidence persistence test
 *
 * Verifies that note + photoUrl fields are saved server-side when a task is
 * marked done and are returned correctly by GET /projects/:id/tasks on reload.
 *
 * Run: node artifacts/api-server/src/__tests__/evidence-persistence.test.mjs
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

async function run() {
  console.log("Evidence persistence test\n");

  // --- 1. Authenticate as admin ---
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

  // --- 2. Create a temporary project ---
  console.log("\n2. Creating test project...");
  const projRes = await fetch(`${BASE}/api/projects`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({
      nameEn: "__test_evidence_project__",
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

  // --- 3. Create a task on that project ---
  console.log("\n3. Creating test task...");
  const taskRes = await fetch(`${BASE}/api/tasks`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({
      projectId,
      titleEn: "__test_evidence_task__",
      titleAr: "__test__",
      status: "todo",
    }),
  });
  assert(taskRes.ok, `Task created (status ${taskRes.status})`);
  const task = await json(taskRes);
  const taskId = task.id;
  assert(typeof taskId === "number", `Task has id: ${taskId}`);

  // --- 4. PATCH task: mark done with note + photoUrl ---
  console.log("\n4. Patching task with evidence (note + photoUrl)...");
  const testNote = "Concrete pour completed — no cracks observed";
  const testPhotoUrl = "https://cdn.example.com/evidence/photo-abc123.jpg";

  const patchRes = await fetch(`${BASE}/api/tasks/${taskId}`, {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({
      status: "done",
      note: testNote,
      photoUrl: testPhotoUrl,
    }),
  });
  assert(patchRes.ok, `PATCH succeeds (status ${patchRes.status})`);
  const patched = await json(patchRes);
  assert(patched.status === "done", `status is "done"`);
  assert(patched.note === testNote, `note is returned in PATCH response`);
  assert(patched.photoUrl === testPhotoUrl, `photoUrl is returned in PATCH response`);

  // --- 5. Reload: GET /projects/:id/tasks (simulates app restart / fresh fetch) ---
  console.log("\n5. Reloading tasks from server (GET /projects/:id/tasks)...");
  const listRes = await fetch(`${BASE}/api/projects/${projectId}/tasks`);
  assert(listRes.ok, `GET tasks succeeds (status ${listRes.status})`);
  const taskList = await json(listRes);
  assert(Array.isArray(taskList), "Response is an array");

  const found = taskList.find((t) => t.id === taskId);
  assert(found !== undefined, `Task ${taskId} is in the list`);
  assert(found?.status === "done", `status persists as "done" after reload`);
  assert(found?.note === testNote, `note persists after reload: "${found?.note}"`);
  assert(found?.photoUrl === testPhotoUrl, `photoUrl persists after reload: "${found?.photoUrl}"`);

  // --- 6. Cleanup ---
  console.log("\n6. Cleaning up test data...");
  await fetch(`${BASE}/api/tasks/${taskId}`, { method: "DELETE", headers: auth });
  await fetch(`${BASE}/api/projects/${projectId}`, { method: "DELETE", headers: auth });
  console.log("  Cleaned up project and task.");

  // --- Summary ---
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
