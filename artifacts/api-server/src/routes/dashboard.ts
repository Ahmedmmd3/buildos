import { Router, type IRouter } from "express";
import { db, projects, serviceRequests, orders, suppliers, materials } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res) => {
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
  const pendingServiceRequests = allServices.filter(
    (s) => s.status === "pending",
  ).length;
  const openOrders = allOrders.filter((o) => o.status !== "completed").length;
  const completionRate = allProjects.length
    ? allProjects.reduce((s, p) => s + (p.progress ?? 0), 0) /
      allProjects.length
    : 0;

  res.json({
    activeProjects,
    totalRevenue,
    totalSpend,
    pendingServiceRequests,
    openOrders,
    suppliersCount: allSuppliers.length,
    materialsCount: allMaterials.length,
    completionRate: Math.round(completionRate),
  });
});

router.get("/dashboard/revenue", async (_req, res) => {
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

router.get("/dashboard/project-status", async (_req, res) => {
  const rows = await db
    .select({ status: projects.status, count: sql<number>`count(*)::int` })
    .from(projects)
    .groupBy(projects.status);
  res.json(rows.map((r) => ({ status: r.status, count: Number(r.count) })));
});

router.get("/dashboard/procurement", async (_req, res) => {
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
