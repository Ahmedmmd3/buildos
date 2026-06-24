import { Router, type IRouter } from "express";
import { db, activity } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/activity", async (_req, res) => {
  const rows = await db
    .select()
    .from(activity)
    .orderBy(desc(activity.createdAt))
    .limit(20);
  res.json(rows);
});

export default router;
