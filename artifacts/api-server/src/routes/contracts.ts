import { Router, type IRouter } from "express";
import { db, contracts } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateContractBody, UpdateContractBody } from "@workspace/api-zod";
import { parseId } from "../lib/errors";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const CONTRACT_ROLES = ["admin", "client", "engineer"] as const;

router.get("/contracts", requireAuth, async (req, res) => {
  let rows = await db
    .select()
    .from(contracts)
    .orderBy(desc(contracts.createdAt));
  if (req.user?.role === "client") {
    rows = rows.filter((r) => r.party === req.user!.name);
  }
  res.json(rows);
});

router.post("/contracts", requireAuth, requireRole(...CONTRACT_ROLES), async (req, res) => {
  const body = CreateContractBody.parse(req.body);
  const [row] = await db.insert(contracts).values(body).returning();
  res.status(201).json(row);
});

router.patch("/contracts/:id", requireAuth, requireRole(...CONTRACT_ROLES), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) {
    res.status(400).json({ error: "Invalid contract id" });
    return;
  }
  const body = UpdateContractBody.parse(req.body);
  const [row] = await db
    .update(contracts)
    .set(body)
    .where(eq(contracts.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Contract not found" });
    return;
  }
  res.json(row);
});

export default router;
