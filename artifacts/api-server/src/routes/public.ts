import { Router, type IRouter } from "express";
import { db, materials, suppliers } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/public/materials", async (_req, res) => {
  const rows = await db
    .select({
      id: materials.id,
      nameEn: materials.nameEn,
      nameAr: materials.nameAr,
      category: materials.category,
      price: materials.price,
      unit: materials.unit,
      rating: materials.rating,
      imageUrl: materials.imageUrl,
    })
    .from(materials)
    .orderBy(desc(materials.rating))
    .limit(12);
  res.json(rows);
});

router.get("/public/materials/categories", async (_req, res) => {
  const rows = await db
    .selectDistinct({ category: materials.category })
    .from(materials);
  res.json(rows.map((r) => r.category));
});

router.get("/public/suppliers", async (_req, res) => {
  const rows = await db
    .select({
      nameEn: suppliers.nameEn,
      nameAr: suppliers.nameAr,
      category: suppliers.category,
      rating: suppliers.rating,
      productsCount: suppliers.productsCount,
      location: suppliers.location,
      verified: suppliers.verified,
    })
    .from(suppliers)
    .where(eq(suppliers.verified, true))
    .orderBy(desc(suppliers.rating))
    .limit(8);
  res.json(rows);
});

export default router;
