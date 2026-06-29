import { Router, type IRouter } from "express";
import { db, materials } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  CreateMaterialBody,
  UpdateMaterialBody,
  ListMaterialsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const CATEGORY_LABELS: Record<string, { en: string; ar: string }> = {
  cement: { en: "Cement", ar: "الأسمنت" },
  steel: { en: "Steel", ar: "الحديد" },
  marble: { en: "Marble", ar: "الرخام" },
  ceramic: { en: "Ceramic", ar: "السيراميك" },
  wood: { en: "Wood", ar: "الأخشاب" },
  paint: { en: "Paint", ar: "الدهانات" },
  plumbing: { en: "Plumbing", ar: "الأدوات الصحية" },
  lighting: { en: "Lighting", ar: "الإضاءة" },
  electrical: { en: "Electrical", ar: "الكهرباء" },
};

router.get("/materials", requireAuth, async (req, res) => {
  const params = ListMaterialsQueryParams.parse(req.query);
  let rows = await db.select().from(materials).orderBy(desc(materials.createdAt));
  if (params.category) {
    rows = rows.filter((r) => r.category === params.category);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.nameEn.toLowerCase().includes(q) ||
        r.nameAr.toLowerCase().includes(q) ||
        r.supplierName.toLowerCase().includes(q),
    );
  }
  res.json(rows);
});

router.post(
  "/materials",
  requireAuth,
  requireRole("supplier", "admin"),
  async (req, res) => {
    const body = CreateMaterialBody.parse(req.body);
    const [row] = await db.insert(materials).values(body).returning();
    res.status(201).json(row);
  },
);

router.get("/material-categories", requireAuth, async (_req, res) => {
  const rows = await db
    .select({
      category: materials.category,
      count: sql<number>`count(*)::int`,
    })
    .from(materials)
    .groupBy(materials.category);

  const counts = new Map(rows.map((r) => [r.category, Number(r.count)]));
  const result = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    key,
    nameEn: label.en,
    nameAr: label.ar,
    count: counts.get(key) ?? 0,
  }));
  res.json(result);
});

router.get("/materials/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(materials).where(eq(materials.id, id));
  if (!row) {
    res.status(404).json({ error: "Material not found" });
    return;
  }
  res.json(row);
});

router.patch(
  "/materials/:id",
  requireAuth,
  requireRole("supplier", "admin"),
  async (req, res) => {
    const id = Number(req.params.id);
    const body = UpdateMaterialBody.parse(req.body);
    const [row] = await db
      .update(materials)
      .set(body)
      .where(eq(materials.id, id))
      .returning();
    if (!row) {
      res.status(404).json({ error: "Material not found" });
      return;
    }
    res.json(row);
  },
);

export default router;
