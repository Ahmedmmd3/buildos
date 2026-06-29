import { Router, type IRouter } from "express";
import { db, projects, serviceRequests, orders, suppliers, materials, invoices } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res) => {
  const isClient = req.user!.role === "client";
  const clientName = req.user!.name;

  if (isClient) {
    const [clientProjects, clientServices] = await Promise.all([
      db.select().from(projects).where(eq(projects.clientName, clientName)),
      db.select().from(serviceRequests).where(eq(serviceRequests.clientName, clientName)),
    ]);

    const activeProjects = clientProjects.filter(
      (p) => p.status !== "completed" && p.status !== "cancelled",
    ).length;
    const totalRevenue = clientProjects.reduce((s, p) => s + (p.budget ?? 0), 0);
    const totalSpend = clientProjects.reduce((s, p) => s + (p.spent ?? 0), 0);
    const pendingServiceRequests = clientServices.filter((s) => s.status === "pending").length;
    const completionRate = clientProjects.length
      ? clientProjects.reduce((s, p) => s + (p.progress ?? 0), 0) / clientProjects.length
      : 0;

    res.json({
      totalProjects: clientProjects.length,
      activeProjects,
      totalRevenue,
      totalSpend,
      pendingServiceRequests,
      pendingServices: pendingServiceRequests,
      openOrders: 0,
      suppliersCount: 0,
      materialsCount: 0,
      completionRate: Math.round(completionRate),
    });
    return;
  }

  const [allProjects, allServices, allOrders, allSuppliers, allMaterials] =
    await Promise.all([
      db.select().from(projects),
      db.select().from(serviceRequests),
      db.select().from(orders),
      db.select().from(suppliers),
      db.select().from(materials),
    ]);

  const activeProjects = allProjects.filter(
    (p) => p.status !== "completed" && p.status !== "cancelled",
  ).length;
  const totalRevenue = allProjects.reduce((s, p) => s + (p.budget ?? 0), 0);
  const totalSpend = allProjects.reduce((s, p) => s + (p.spent ?? 0), 0);
  const pendingServiceRequests = allServices.filter((s) => s.status === "pending").length;
  const openOrders = allOrders.filter((o) => o.status !== "completed").length;
  const completionRate = allProjects.length
    ? allProjects.reduce((s, p) => s + (p.progress ?? 0), 0) / allProjects.length
    : 0;

  res.json({
    totalProjects: allProjects.length,
    activeProjects,
    totalRevenue,
    totalSpend,
    pendingServiceRequests,
    pendingServices: pendingServiceRequests,
    openOrders,
    suppliersCount: allSuppliers.length,
    materialsCount: allMaterials.length,
    completionRate: Math.round(completionRate),
  });
});

router.get("/dashboard/revenue", requireAuth, async (req, res) => {
  if (req.user!.role === "client") {
    const clientName = req.user!.name;
    const [clientProjects, clientInvoices] = await Promise.all([
      db.select().from(projects).where(eq(projects.clientName, clientName)),
      db.select().from(invoices).where(eq(invoices.clientName, clientName)),
    ]);

    const revenueByMonth: Record<number, number> = {};
    for (const inv of clientInvoices) {
      if (inv.dueDate) {
        const month = new Date(inv.dueDate).getMonth() + 1;
        revenueByMonth[month] = (revenueByMonth[month] ?? 0) + inv.amount;
      }
    }

    const totalSpent = clientProjects.reduce((s, p) => s + (p.spent ?? 0), 0);
    const monthlySpend = Math.round(totalSpent / 12);

    res.json(
      Array.from({ length: 12 }, (_, i) => ({
        month: String(i + 1),
        revenue: revenueByMonth[i + 1] ?? 0,
        spend: monthlySpend,
      })),
    );
    return;
  }

  const data = Array.from({ length: 12 }, (_, i) => {
    const base = i + 1;
    return {
      month: String(base),
      revenue: 1800000 + base * 240000 + (base % 3) * 120000,
      spend: 1100000 + base * 160000 + (base % 2) * 90000,
    };
  });
  res.json(data);
});

router.get("/dashboard/project-status", requireAuth, async (req, res) => {
  if (req.user!.role === "client") {
    const clientProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.clientName, req.user!.name));
    const counts: Record<string, number> = {};
    for (const p of clientProjects) {
      counts[p.status] = (counts[p.status] ?? 0) + 1;
    }
    res.json(
      Object.entries(counts).map(([status, count]) => ({ status, count })),
    );
    return;
  }

  const rows = await db
    .select({ status: projects.status, count: sql<number>`count(*)::int` })
    .from(projects)
    .groupBy(projects.status);
  res.json(rows.map((r) => ({ status: r.status, count: Number(r.count) })));
});

router.get("/dashboard/procurement", requireAuth, async (req, res) => {
  if (req.user!.role === "client") {
    res.json([]);
    return;
  }

  const matRows = await db
    .select({
      category: materials.category,
      amount: sql<number>`coalesce(sum(${materials.price} * ${materials.stock}),0)`,
    })
    .from(materials)
    .groupBy(materials.category);

  res.json(
    matRows.map((r) => ({ category: r.category, amount: Number(r.amount) })),
  );
});

export default router;
