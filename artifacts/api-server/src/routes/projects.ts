import { Router, type IRouter } from "express";
import { db, projects, tasks } from "@workspace/db";
import { eq, desc, isNull, and } from "drizzle-orm";
import {
  CreateProjectBody,
  UpdateProjectBody,
  ListProjectsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const PROJECT_ROLES = ["admin", "client", "engineer", "contractor"] as const;

router.get("/projects", requireAuth, async (req, res) => {
  const params = ListProjectsQueryParams.parse(req.query);
  let rows = await db.select().from(projects).orderBy(desc(projects.createdAt));
  if (params.status) {
    rows = rows.filter((r) => r.status === params.status);
  }
  if (req.user?.role === "client") {
    rows = rows.filter((r) => r.clientName === req.user!.name);
  }
  res.json(rows);
});

router.post("/projects", requireAuth, requireRole(...PROJECT_ROLES), async (req, res) => {
  const body = CreateProjectBody.parse(req.body);
  const [row] = await db.insert(projects).values(body).returning();
  res.status(201).json(row);
});

router.get("/projects/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(row);
});

router.patch("/projects/:id", requireAuth, requireRole(...PROJECT_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateProjectBody.parse(req.body);
  const [row] = await db
    .update(projects)
    .set(body)
    .where(eq(projects.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(row);
});

router.delete("/projects/:id", requireAuth, requireRole("admin", "client"), async (req, res) => {
  const id = Number(req.params.id);
  await db.update(tasks).set({ deletedAt: new Date() }).where(
    and(eq(tasks.projectId, id), isNull(tasks.deletedAt))
  );
  await db.delete(projects).where(eq(projects.id, id));
  res.status(204).send();
});

router.get("/projects/:id/tasks", async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.projectId, id), isNull(tasks.deletedAt)))
    .orderBy(desc(tasks.createdAt));
  res.json(rows);
});

export default router;
