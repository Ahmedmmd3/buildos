import { Router, type IRouter } from "express";
import { db, tasks } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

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
});

router.patch("/tasks/:id", requireAuth, requireRole(...TASK_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateTaskBody.parse(req.body);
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
});

router.delete("/tasks/:id", requireAuth, requireRole(...TASK_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(tasks).where(eq(tasks.id, id));
  res.status(204).send();
});

export default router;
