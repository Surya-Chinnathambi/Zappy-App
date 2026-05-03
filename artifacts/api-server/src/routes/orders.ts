import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, usersTable, productsTable } from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

const DELIVERY_FEE = 25; // fixed server-side delivery fee

// Only accept product IDs + quantities from client — prices come from DB
const orderItemInputSchema = z.object({
  id: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

// Customer: place order
router.post("/orders", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user;

  const schema = z.object({
    items: z.array(orderItemInputSchema).min(1).max(50),
    address: z.string().min(1).max(500),
    estimatedTime: z.string().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }

  const { items, address, estimatedTime } = parsed.data;

  try {
    // ── Verify all products exist and are active + in stock ──────────────────
    const productIds = items.map((i) => i.id);
    const dbProducts = await db
      .select()
      .from(productsTable)
      .where(inArray(productsTable.id, productIds));

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    for (const item of items) {
      const p = productMap.get(item.id);
      if (!p) {
        res.status(400).json({ error: `Product ${item.id} not found` });
        return;
      }
      if (!p.active || !p.inStock) {
        res.status(400).json({ error: `${p.name} is currently unavailable` });
        return;
      }
    }

    // ── Calculate totals server-side (never trust client prices) ─────────────
    const enrichedItems = items.map((item) => {
      const p = productMap.get(item.id)!;
      return {
        id: p.id,
        name: p.name,
        price: parseFloat(p.price),
        quantity: item.quantity,
        unit: p.unit,
        imageUrl: p.imageUrl ?? undefined,
      };
    });

    const subtotal = enrichedItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    );
    const total = subtotal + DELIVERY_FEE;

    const [order] = await db
      .insert(ordersTable)
      .values({
        userId: jwtUser.userId,
        items: enrichedItems,
        subtotal: subtotal.toFixed(2),
        deliveryFee: String(DELIVERY_FEE),
        total: total.toFixed(2),
        address,
        status: "processing",
        estimatedTime: estimatedTime ?? "10-15 mins",
      })
      .returning();

    res.status(201).json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Customer: get my orders
router.get("/orders/mine", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user;
  try {
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, jwtUser.userId))
      .orderBy(desc(ordersTable.createdAt));
    res.json(orders);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: get all orders
router.get("/orders", requireAdmin, async (req, res) => {
  try {
    const orders = await db
      .select({
        id: ordersTable.id,
        userId: ordersTable.userId,
        items: ordersTable.items,
        subtotal: ordersTable.subtotal,
        deliveryFee: ordersTable.deliveryFee,
        total: ordersTable.total,
        status: ordersTable.status,
        address: ordersTable.address,
        estimatedTime: ordersTable.estimatedTime,
        createdAt: ordersTable.createdAt,
        updatedAt: ordersTable.updatedAt,
        userName: usersTable.name,
        userPhone: usersTable.phone,
      })
      .from(ordersTable)
      .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
      .orderBy(desc(ordersTable.createdAt));
    res.json(orders);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: update order status
router.put("/orders/:id/status", requireAdmin, async (req, res) => {
  const schema = z.object({
    status: z.enum(["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"]),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  try {
    const [order] = await db
      .update(ordersTable)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(ordersTable.id, Number(req.params.id)))
      .returning();
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
