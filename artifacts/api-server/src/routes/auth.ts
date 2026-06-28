import { Router, type IRouter } from "express";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { LoginBody } from "@workspace/api-zod";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
  requireAuth,
  type AppRole,
} from "../middlewares/auth";

const router: IRouter = Router();

router.post("/auth/login", async (req, res) => {
  const { email, password } = LoginBody.parse(req.body);
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()));

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = createSessionToken({ id: user.id, role: user.role as AppRole });
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, req.user!.id));

  if (!user) {
    res.clearCookie(SESSION_COOKIE, sessionCookieOptions());
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
});

router.post("/auth/logout", async (_req, res) => {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  res.status(204).end();
});

export default router;
