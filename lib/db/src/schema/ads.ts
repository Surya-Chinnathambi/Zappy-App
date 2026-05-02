import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const adsTable = pgTable("ads", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  cta: text("cta").notNull().default("Shop Now"),
  imageUrl: text("image_url"),
  bgColor: text("bg_color").notNull().default("#0C831F"),
  accentColor: text("accent_color").notNull().default("#0A6B1A"),
  emoji: text("emoji").notNull().default("🛒"),
  type: text("type").notNull().default("banner"),
  link: text("link").notNull().default("/"),
  tag: text("tag").notNull().default(""),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdSchema = createInsertSchema(adsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertAd = z.infer<typeof insertAdSchema>;
export type Ad = typeof adsTable.$inferSelect;
