import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

// Public: list products
router.get("/products", async (req, res) => {
  try {
    const { category, search, tag } = req.query as Record<string, string>;
    let query = db.select().from(productsTable).where(eq(productsTable.active, true));
    const products = await db.select().from(productsTable)
      .where(
        and(
          eq(productsTable.active, true),
          category ? eq(productsTable.categoryId, Number(category)) : undefined,
          tag ? eq(productsTable.tag, tag) : undefined,
          search ? ilike(productsTable.name, `%${search}%`) : undefined,
        )
      );
    res.json(products);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Public: get single product
router.get("/products/:id", async (req, res) => {
  try {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, Number(req.params.id))).limit(1);
    if (!product) { res.status(404).json({ error: "Product not found" }); return; }
    res.json(product);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: create product
router.post("/products", requireAdmin, async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    price: z.string(),
    mrp: z.string(),
    unit: z.string().min(1),
    categoryId: z.number(),
    imageUrl: z.string().optional(),
    inStock: z.boolean().default(true),
    tag: z.string().optional(),
    active: z.boolean().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input", details: parsed.error.issues }); return; }
  try {
    const [product] = await db.insert(productsTable).values(parsed.data).returning();
    res.status(201).json(product);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: update product
router.put("/products/:id", requireAdmin, async (req, res) => {
  try {
    const [product] = await db.update(productsTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(productsTable.id, Number(req.params.id)))
      .returning();
    if (!product) { res.status(404).json({ error: "Product not found" }); return; }
    res.json(product);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: delete product
router.delete("/products/:id", requireAdmin, async (req, res) => {
  try {
    await db.update(productsTable).set({ active: false }).where(eq(productsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
