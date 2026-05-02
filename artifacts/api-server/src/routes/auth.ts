import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, requireAuth } from "../middlewares/auth.js";
import { z } from "zod/v4";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(10),
  email: z.string().email().optional(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  phone: z.string().min(10),
  password: z.string().min(1),
});

router.post("/auth/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }
  const { name, phone, email, password } = parsed.data;
  try {
    const existing = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "Phone number already registered" });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(usersTable).values({
      name, phone, email, passwordHash, role: "customer",
    }).returning();
    const token = signToken({ userId: user.id, role: user.role, phone: user.phone });
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role, address: user.address },
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { phone, password } = parsed.data;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
    if (!user || !user.passwordHash) {
      res.status(401).json({ error: "Invalid phone or password" });
      return;
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid phone or password" });
      return;
    }
    const token = signToken({ userId: user.id, role: user.role, phone: user.phone });
    res.json({
      token,
      user: { id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role, address: user.address },
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, jwtUser.userId)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role, address: user.address });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/auth/me", requireAuth, async (req, res) => {
  const jwtUser = (req as any).user;
  const schema = z.object({ name: z.string().optional(), email: z.string().email().optional(), address: z.string().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const [user] = await db.update(usersTable).set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(usersTable.id, jwtUser.userId)).returning();
    res.json({ id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role, address: user.address });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
