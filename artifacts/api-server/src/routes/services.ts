import { Router, type IRouter } from "express";
import { db, serviceRequests, serviceTypes } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateServiceRequestBody,
  UpdateServiceRequestBody,
  ListServiceRequestsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const SERVICE_ROLES = ["admin", "client", "engineer"] as const;

router.get("/services", requireAuth, async (req, res) => {
  const params = ListServiceRequestsQueryParams.parse(req.query);
  let rows = await db
    .select()
    .from(serviceRequests)
    .orderBy(desc(serviceRequests.createdAt));
  if (params.status) {
    rows = rows.filter((r) => r.status === params.status);
  }
  if (req.user?.role === "client") {
    rows = rows.filter((r) => r.clientName === req.user!.name);
  }
  res.json(rows);
});

router.post("/services", requireAuth, requireRole(...SERVICE_ROLES), async (req, res) => {
  const body = CreateServiceRequestBody.parse(req.body);
  const [row] = await db.insert(serviceRequests).values(body).returning();
  res.status(201).json(row);
});

router.patch("/services/:id", requireAuth, requireRole(...SERVICE_ROLES), async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateServiceRequestBody.parse(req.body);
  const [row] = await db
    .update(serviceRequests)
    .set(body)
    .where(eq(serviceRequests.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Service request not found" });
    return;
  }
  res.json(row);
});

router.get("/service-types", async (_req, res) => {
  const rows = await db.select().from(serviceTypes);
  res.json(rows);
});

export default router;
