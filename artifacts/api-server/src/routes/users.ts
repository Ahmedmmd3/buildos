import { Router, type IRouter } from "express";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/users", requireAuth, requireRole("admin"), async (_req, res) => {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(users.createdAt);
  res.json(rows);
});

router.post("/users", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, email, password, role } = req.body as {
    name: string;
    email: string;
    password: string;
    role: string;
  };

  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()));

  if (existing.length > 0) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [row] = await db
    .insert(users)
    .values({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    });

  res.status(201).json(row);
});

router.post("/users/push-token", requireAuth, async (req, res) => {
  const { pushToken } = req.body as { pushToken?: string };
  if (!pushToken || typeof pushToken !== "string" || !pushToken.trim()) {
    res.status(400).json({ error: "pushToken is required" });
    return;
  }
  await db
    .update(users)
    .set({ pushToken: pushToken.trim() })
    .where(eq(users.id, req.user!.id));
  res.json({ success: true });
});

router.delete("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  if (req.user && req.user.id === id) {
    res.status(400).json({ error: "Cannot delete your own account" });
    return;
  }

  const [row] = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
  if (!row) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({ success: true });
});

export default router;
