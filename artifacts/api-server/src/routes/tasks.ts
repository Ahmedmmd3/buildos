import { Router, type IRouter } from "express";
import { db, tasks } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";
import { sendPushNotifications, getTokensForNames } from "../lib/pushNotifications";

const router: IRouter = Router();

const TASK_ROLES = ["admin", "client", "engineer", "contractor"] as const;

router.get("/tasks", async (_req, res) => {
  const rows = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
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

  const [row] = await db
    .update(tasks)
    .set(body)
    .where(eq(tasks.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Task not found" });
    return;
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

router.delete("/tasks/:id", requireAuth, requireRole(...TASK_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(tasks).where(eq(tasks.id, id));
  res.status(204).send();
});

export default router;
