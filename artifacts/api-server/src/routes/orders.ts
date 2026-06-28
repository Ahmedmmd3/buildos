import { Router, type IRouter } from "express";
import { db, orders, orderItems } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateOrderBody, UpdateOrderBody } from "@workspace/api-zod";
import { parseId } from "../lib/errors";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const ORDER_ROLES = ["admin", "contractor", "supplier"] as const;

router.get("/orders", async (_req, res) => {
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  res.json(rows);
});

router.get("/orders/:id/items", async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid order id" }); return; }
  const rows = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  res.json(rows);
});

router.post("/orders", requireAuth, requireRole(...ORDER_ROLES), async (req, res) => {
  const body = CreateOrderBody.parse(req.body);
  const reference = `${body.type === "rfq" ? "RFQ" : "PO"}-${Date.now().toString().slice(-6)}`;
  const [row] = await db
    .insert(orders)
    .values({ ...body, reference })
    .returning();
  res.status(201).json(row);
});

router.patch("/orders/:id", requireAuth, requireRole(...ORDER_ROLES), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) {
    res.status(400).json({ error: "Invalid order id" });
    return;
  }
  const body = UpdateOrderBody.parse(req.body);
  const [row] = await db
    .update(orders)
    .set(body)
    .where(eq(orders.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(row);
});

export default router;
