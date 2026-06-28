import { Router, type IRouter } from "express";
import { db, blueprints, blueprintComments } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { parseId } from "../lib/errors";

const router: IRouter = Router();

const ENGINEER_ONLY = ["admin", "engineer"] as const;
const CAN_VIEW = ["admin", "engineer", "contractor"] as const;

function validateBlueprint(body: Record<string, unknown>) {
  const { titleEn, titleAr, fileUrl, fileName, fileType, uploadedBy } = body;
  if (!titleEn || !titleAr || !fileUrl || !fileName || !fileType || !uploadedBy) {
    throw new Error("Missing required fields");
  }
  return {
    titleEn: String(titleEn),
    titleAr: String(titleAr),
    description: body.description ? String(body.description) : undefined,
    fileUrl: String(fileUrl),
    fileName: String(fileName),
    fileType: String(fileType),
    uploadedBy: String(uploadedBy),
    version: body.version ? Number(body.version) : 1,
  };
}

function validateComment(body: Record<string, unknown>) {
  const { authorName, role, comment } = body;
  if (!authorName || !role || !comment) throw new Error("Missing required fields");
  return { authorName: String(authorName), role: String(role), comment: String(comment) };
}

/* ── List blueprints ── */
router.get("/blueprints", requireAuth, requireRole(...CAN_VIEW), async (_req, res) => {
  const rows = await db
    .select()
    .from(blueprints)
    .orderBy(desc(blueprints.createdAt));
  res.json(rows);
});

/* ── Create blueprint (engineer/admin only) ── */
router.post("/blueprints", requireAuth, requireRole(...ENGINEER_ONLY), async (req, res) => {
  try {
    const body = validateBlueprint(req.body as Record<string, unknown>);
    const [row] = await db.insert(blueprints).values(body).returning();
    res.status(201).json(row);
  } catch {
    res.status(400).json({ error: "Missing required fields" });
  }
});

/* ── Delete blueprint (engineer/admin only) ── */
router.delete("/blueprints/:id", requireAuth, requireRole(...ENGINEER_ONLY), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(blueprints).where(eq(blueprints.id, id));
  res.status(204).end();
});

/* ── List comments for a blueprint ── */
router.get("/blueprints/:id/comments", requireAuth, requireRole(...CAN_VIEW), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid id" }); return; }
  const rows = await db
    .select()
    .from(blueprintComments)
    .where(eq(blueprintComments.blueprintId, id))
    .orderBy(desc(blueprintComments.createdAt));
  res.json(rows);
});

/* ── Add comment ── */
router.post("/blueprints/:id/comments", requireAuth, requireRole(...CAN_VIEW), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid id" }); return; }
  let body;
  try {
    body = validateComment(req.body as Record<string, unknown>);
  } catch {
    res.status(400).json({ error: "Missing required fields" }); return;
  }
  const [row] = await db
    .insert(blueprintComments)
    .values({ ...body, blueprintId: id })
    .returning();
  res.status(201).json(row);
});

export default router;
