import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, ordersTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, count, desc, sql } from "drizzle-orm";
import { requireAdmin, requireSuperAdmin } from "../middlewares/auth.js";
import bcrypt from "bcryptjs";
import { z } from "zod/v4";

const router = Router();

// Dashboard stats
router.get("/admin/stats", requireAdmin, async (req, res) => {
  try {
    const [userCount] = await db.select({ count: count() }).from(usersTable);
    const [orderCount] = await db.select({ count: count() }).from(ordersTable);
    const [productCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.active, true));
    const [revenueResult] = await db.select({ total: sql<string>`COALESCE(SUM(total), 0)` }).from(ordersTable).where(eq(ordersTable.status, "delivered"));
    const recentOrders = await db.select({
      id: ordersTable.id,
      total: ordersTable.total,
      status: ordersTable.status,
      createdAt: ordersTable.createdAt,
      userName: usersTable.name,
      userPhone: usersTable.phone,
    }).from(ordersTable)
      .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
      .orderBy(desc(ordersTable.createdAt)).limit(5);

    res.json({
      users: userCount.count,
      orders: orderCount.count,
      products: productCount.count,
      revenue: revenueResult.total,
      recentOrders,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// List all users (admin)
router.get("/admin/users", requireAdmin, async (req, res) => {
  try {
    const users = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      phone: usersTable.phone,
      email: usersTable.email,
      role: usersTable.role,
      address: usersTable.address,
      createdAt: usersTable.createdAt,
    }).from(usersTable).orderBy(desc(usersTable.createdAt));
    res.json(users);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Update user role (superadmin only)
router.put("/admin/users/:id/role", requireSuperAdmin, async (req, res) => {
  const schema = z.object({ role: z.enum(["customer", "admin", "superadmin"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid role" }); return; }
  try {
    const [user] = await db.update(usersTable).set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(usersTable.id, Number(req.params.id))).returning();
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ id: user.id, name: user.name, phone: user.phone, role: user.role });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Create admin user (superadmin only)
router.post("/admin/users", requireSuperAdmin, async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    phone: z.string().min(10),
    email: z.string().email().optional(),
    password: z.string().min(6),
    role: z.enum(["customer", "admin", "superadmin"]).default("admin"),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input", details: parsed.error.issues }); return; }
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const [user] = await db.insert(usersTable).values({ ...parsed.data, passwordHash }).returning();
    res.status(201).json({ id: user.id, name: user.name, phone: user.phone, role: user.role });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
