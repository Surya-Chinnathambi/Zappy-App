import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

const orderItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.number(),
  quantity: z.number(),
  unit: z.string(),
  imageUrl: z.string().optional(),
});

// Customer: place order
router.post("/orders", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user;
  const schema = z.object({
    items: z.array(orderItemSchema).min(1),
    subtotal: z.union([z.number(), z.string()]).transform(Number),
    deliveryFee: z.union([z.number(), z.string()]).transform(Number),
    total: z.union([z.number(), z.string()]).transform(Number),
    address: z.string().min(1),
    estimatedTime: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input", details: parsed.error.issues }); return; }
  try {
    const [order] = await db.insert(ordersTable).values({
      userId: jwtUser.userId,
      items: parsed.data.items,
      subtotal: String(parsed.data.subtotal),
      deliveryFee: String(parsed.data.deliveryFee),
      total: String(parsed.data.total),
      address: parsed.data.address,
      status: "processing",
      estimatedTime: parsed.data.estimatedTime ?? "10-15 mins",
    }).returning();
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
    const orders = await db.select().from(ordersTable)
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
    const orders = await db.select({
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
    }).from(ordersTable)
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
  const schema = z.object({ status: z.enum(["processing", "confirmed", "out_for_delivery", "delivered", "cancelled"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid status" }); return; }
  try {
    const [order] = await db.update(ordersTable)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(ordersTable.id, Number(req.params.id)))
      .returning();
    if (!order) { res.status(404).json({ error: "Order not found" }); return; }
    res.json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
