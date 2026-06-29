import { Router, type IRouter } from "express";
import { db, projects, tasks, users } from "@workspace/db";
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
    rows = rows.filter((r) =>
      r.clientId !== null
        ? r.clientId === req.user!.id
        : r.clientName === req.user!.name,
    );
  }
  res.json(rows);
});

router.post("/projects", requireAuth, requireRole(...PROJECT_ROLES), async (req, res) => {
  const body = CreateProjectBody.parse(req.body);

  let clientId: number | null = null;
  if (req.user!.role === "client") {
    clientId = req.user!.id;
  } else if (body.clientName) {
    const [found] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.name, body.clientName));
    clientId = found?.id ?? null;
  }

  const [row] = await db.insert(projects).values({ ...body, clientId }).returning();
  res.status(201).json(row);
});

router.get("/projects/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  if (req.user!.role === "client") {
    const allowed =
      row.clientId !== null
        ? row.clientId === req.user!.id
        : row.clientName === req.user!.name;
    if (!allowed) {
      res.status(403).json({ error: "You do not have permission to view this project" });
      return;
    }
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

router.get("/projects/:id/tasks", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (req.user!.role === "client") {
    const [project] = await db
      .select({ clientId: projects.clientId, clientName: projects.clientName })
      .from(projects)
      .where(eq(projects.id, id));
    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    const allowed =
      project.clientId !== null
        ? project.clientId === req.user!.id
        : project.clientName === req.user!.name;
    if (!allowed) {
      res.status(403).json({ error: "You do not have permission to view this project" });
      return;
    }
  }
  const rows = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.projectId, id), isNull(tasks.deletedAt)))
    .orderBy(desc(tasks.createdAt));
  res.json(rows);
});

export default router;
