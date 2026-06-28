import { Router, type IRouter } from "express";
import { db, invoices } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateInvoiceBody, UpdateInvoiceBody } from "@workspace/api-zod";
import { parseId } from "../lib/errors";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const INVOICE_ROLES = ["admin", "client"] as const;

router.get("/invoices", requireAuth, async (req, res) => {
  let rows = await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  if (req.user?.role === "client") {
    rows = rows.filter((r) => r.clientName === req.user!.name);
  }
  res.json(rows);
});

router.post("/invoices", requireAuth, requireRole(...INVOICE_ROLES), async (req, res) => {
  const body = CreateInvoiceBody.parse(req.body);
  const number = body.number ?? `INV-${Date.now().toString().slice(-6)}`;
  const [row] = await db
    .insert(invoices)
    .values({ ...body, number })
    .returning();
  res.status(201).json(row);
});

router.patch("/invoices/:id", requireAuth, requireRole(...INVOICE_ROLES), async (req, res) => {
  const id = parseId(req.params.id as string);
  if (id === null) {
    res.status(400).json({ error: "Invalid invoice id" });
    return;
  }
  const body = UpdateInvoiceBody.parse(req.body);
  const [row] = await db
    .update(invoices)
    .set(body)
    .where(eq(invoices.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  res.json(row);
});

export default router;
