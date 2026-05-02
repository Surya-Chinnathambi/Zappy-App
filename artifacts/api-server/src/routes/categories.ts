import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable)
      .where(eq(categoriesTable.active, true))
      .orderBy(asc(categoriesTable.sortOrder));
    res.json(categories);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/categories", requireAdmin, async (req, res) => {
  const schema = z.object({
    slug: z.string().min(1),
    name: z.string().min(1),
    imageUrl: z.string().optional(),
    color: z.string().default("#E8F5E9"),
    sortOrder: z.number().default(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const [cat] = await db.insert(categoriesTable).values(parsed.data).returning();
    res.status(201).json(cat);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/categories/:id", requireAdmin, async (req, res) => {
  try {
    const [cat] = await db.update(categoriesTable).set(req.body)
      .where(eq(categoriesTable.id, Number(req.params.id))).returning();
    if (!cat) { res.status(404).json({ error: "Category not found" }); return; }
    res.json(cat);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/categories/:id", requireAdmin, async (req, res) => {
  try {
    await db.update(categoriesTable).set({ active: false }).where(eq(categoriesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
