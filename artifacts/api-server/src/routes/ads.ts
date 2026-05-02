import { Router } from "express";
import { db, adsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

// Public: list active ads
router.get("/ads", async (req, res) => {
  try {
    const { type } = req.query as Record<string, string>;
    const all = await db.select().from(adsTable)
      .where(eq(adsTable.active, true))
      .orderBy(asc(adsTable.sortOrder), asc(adsTable.id));
    const ads = type ? all.filter((a) => a.type === type) : all;
    res.json(ads);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

const adBodySchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().default(""),
  cta: z.string().default("Shop Now"),
  imageUrl: z.string().optional(),
  bgColor: z.string().default("#0C831F"),
  accentColor: z.string().default("#0A6B1A"),
  emoji: z.string().default("🛒"),
  type: z.string().default("banner"),
  link: z.string().default("/"),
  tag: z.string().default(""),
  active: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

// Admin: create ad
router.post("/ads", requireAdmin, async (req, res) => {
  const parsed = adBodySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  try {
    const [ad] = await db.insert(adsTable).values(parsed.data).returning();
    res.status(201).json(ad);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: update ad
router.put("/ads/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = adBodySchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  try {
    const [ad] = await db.update(adsTable).set(parsed.data).where(eq(adsTable.id, id)).returning();
    if (!ad) return res.status(404).json({ error: "Ad not found" });
    res.json(ad);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: delete ad
router.delete("/ads/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  try {
    await db.delete(adsTable).where(eq(adsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
