import { Router, type IRouter } from "express";
import { db, orders, orderItems } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateOrderBody, UpdateOrderBody } from "@workspace/api-zod";
import { parseId } from "../lib/errors";
import { requireAuth, requireRole } from "../middlewares/auth";
import { sendPushNotifications, getTokensForRoles } from "../lib/pushNotifications";

const router: IRouter = Router();

const ORDER_ROLES = ["admin", "contractor", "supplier"] as const;

router.get("/orders", requireAuth, async (req, res) => {
  let rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  if (req.user!.role === "supplier") {
    rows = rows.filter((r) => r.supplierName === req.user!.name);
  }
  res.json(rows);
});

router.get("/orders/:id/items", requireAuth, async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid order id" }); return; }
  if (req.user!.role === "supplier") {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order || order.supplierName !== req.user!.name) {
      res.status(403).json({ error: "You do not have permission to view this order" });
      return;
    }
  }
  const rows = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  res.json(rows);
});

router.get("/orders/:id/history", requireAuth, async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) { res.status(400).json({ error: "Invalid order id" }); return; }
  res.json([]);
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

  const [existing] = await db.select().from(orders).where(eq(orders.id, id));

  const [row] = await db
    .update(orders)
    .set(body)
    .where(eq(orders.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (body.status === "approved" && existing?.status !== "approved") {
    void (async () => {
      const tokens = await getTokensForRoles(["engineer", "contractor"]);
      if (tokens.length > 0) {
        await sendPushNotifications(
          tokens.map((to) => ({
            to,
            title: "Order Approved",
            body: `Order ${row.reference} has been approved.`,
            data: { screen: "orders", orderId: row.id },
          }))
        );
      }
    })();
  }

  res.json(row);
});

export default router;
