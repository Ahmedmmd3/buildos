import { Router, type IRouter } from "express";
import { db, suppliers } from "@workspace/db";
import { desc } from "drizzle-orm";
import { CreateSupplierBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/suppliers", requireAuth, async (_req, res) => {
  const rows = await db
    .select()
    .from(suppliers)
    .orderBy(desc(suppliers.createdAt));
  res.json(rows);
});

router.post("/suppliers", requireAuth, requireRole("admin", "supplier"), async (req, res) => {
  const body = CreateSupplierBody.parse(req.body);
  const [row] = await db.insert(suppliers).values(body).returning();
  res.status(201).json(row);
});

export default router;
