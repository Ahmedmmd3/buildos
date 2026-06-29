import { Router, type IRouter } from "express";
import { db, tasks, taskEvidenceLog } from "@workspace/db";
import { eq, desc, isNull } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";
import { sendPushNotifications, getTokensForNames } from "../lib/pushNotifications";

const router: IRouter = Router();

const TASK_ROLES = ["admin", "client", "engineer", "contractor"] as const;

router.get("/tasks", async (_req, res) => {
  const rows = await db
    .select()
    .from(tasks)
    .where(isNull(tasks.deletedAt))
    .orderBy(desc(tasks.createdAt));
  res.json(rows);
});

router.post("/tasks", requireAuth, requireRole(...TASK_ROLES), async (req, res) => {
  const body = CreateTaskBody.parse(req.body);
  const [row] = await db.insert(tasks).values(body).returning();
  res.status(201).json(row);

  if (row.assignee) {
    void (async () => {
      const tokens = await getTokensForNames([row.assignee!]);
      if (tokens.length > 0) {
        const title = row.titleEn ?? "New Task";
        await sendPushNotifications(
          tokens.map((to) => ({
            to,
            title: "Task Assigned",
            body: `You have been assigned: ${title}`,
            data: { screen: "projects", projectId: row.projectId },
          }))
        );
      }
    })();
  }
});

router.patch("/tasks/:id", requireAuth, requireRole(...TASK_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateTaskBody.parse(req.body);

  const [existing] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!existing || existing.deletedAt !== null) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const now = new Date();
  const changedBy = req.user?.name ?? null;

  const updates: Record<string, unknown> = { ...body };
  const logEntries: Array<{ field: string; oldValue: string | null; newValue: string | null }> = [];

  if ("note" in body && body.note !== existing.note) {
    updates.noteUpdatedAt = now;
    logEntries.push({ field: "note", oldValue: existing.note ?? null, newValue: (body.note as string | null | undefined) ?? null });
  }
  if ("photoUrl" in body && body.photoUrl !== existing.photoUrl) {
    updates.photoUpdatedAt = now;
    logEntries.push({ field: "photoUrl", oldValue: existing.photoUrl ?? null, newValue: (body.photoUrl as string | null | undefined) ?? null });
  }

  const [row] = await db
    .update(tasks)
    .set(updates)
    .where(eq(tasks.id, id))
    .returning();

  if (logEntries.length > 0) {
    await db.insert(taskEvidenceLog).values(
      logEntries.map((e) => ({ taskId: id, field: e.field, oldValue: e.oldValue, newValue: e.newValue, changedBy, changedAt: now }))
    );
  }

  res.json(row);

  const newAssignee = body.assignee;
  const assigneeChanged = newAssignee && newAssignee !== existing?.assignee;

  if (assigneeChanged) {
    void (async () => {
      const tokens = await getTokensForNames([newAssignee]);
      if (tokens.length > 0) {
        const title = row.titleEn ?? "Task";
        await sendPushNotifications(
          tokens.map((to) => ({
            to,
            title: "Task Assigned",
            body: `You have been assigned: ${title}`,
            data: { screen: "projects", projectId: row.projectId },
          }))
        );
      }
    })();
  }
});

router.get("/tasks/:id/evidence-log", requireAuth, requireRole("admin", "engineer"), async (req, res) => {
  const id = Number(req.params.id);
  const role = req.user!.role;

  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));

  if (role === "engineer") {
    if (!task || task.deletedAt !== null) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    if (task.assignee !== req.user!.name) {
      res.status(403).json({ error: "You do not have permission to view this task's history" });
      return;
    }
  }

  const rows = await db
    .select()
    .from(taskEvidenceLog)
    .where(eq(taskEvidenceLog.taskId, id))
    .orderBy(desc(taskEvidenceLog.changedAt));

  if (role === "engineer") {
    res.json(rows.map((r) => ({ ...r, changedBy: null })));
  } else {
    res.json(rows);
  }
});

router.delete("/tasks/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const [existing] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!existing) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  await db.update(tasks).set({ deletedAt: new Date() }).where(eq(tasks.id, id));
  res.status(204).send();
});

export default router;
