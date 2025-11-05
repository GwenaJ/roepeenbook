import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const books = pgTable("books", {
  isbn: varchar("isbn", { length: 20 }).primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  nstc: varchar("nstc", { length: 50 }),
  format: text("format"),
  releaseDate: text("release_date"),
  status: text("status"),
  deliveryTime: text("delivery_time"),
  storeStock: integer("store_stock").notNull().default(0),
  price: decimal("price", { precision: 10, scale: 2 }),
  publisher: text("publisher"),
  firstReleaseYear: text("first_release_year"),
  language: varchar("language", { length: 10 }),
  cbStock: integer("cb_stock").notNull().default(0),
  librisUrl: text("libris_url"),
  coverUrl: text("cover_url"),
  branch: text("branch").default("Amsterdam"),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  status: text("status").notNull().default("pending"),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  isbn: varchar("isbn").notNull().references(() => books.isbn),
  quantity: integer("quantity").notNull().default(1),
  title: text("title").notNull(),
  author: text("author").notNull(),
});

export const inventoryCounts = pgTable("inventory_counts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  isbn: varchar("isbn").notNull().references(() => books.isbn),
  countedQuantity: integer("counted_quantity").notNull(),
  countedAt: timestamp("counted_at").notNull().defaultNow(),
  title: text("title").notNull(),
  author: text("author").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertBookSchema = createInsertSchema(books);
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true });
export const insertInventoryCountSchema = createInsertSchema(inventoryCounts).omit({ id: true, countedAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Book = typeof books.$inferSelect;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type InventoryCount = typeof inventoryCounts.$inferSelect;
export type InsertInventoryCount = z.infer<typeof insertInventoryCountSchema>;
