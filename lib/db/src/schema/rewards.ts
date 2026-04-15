import { pgTable, serial, integer, text, timestamp, boolean, varchar } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rewardPointsTable = pgTable("reward_points", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  pointsBalance: integer("points_balance").notNull().default(0),
  lifetimePoints: integer("lifetime_points").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const pointTransactionsTable = pgTable("point_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  amount: integer("amount").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rewardsCatalogTable = pgTable("rewards_catalog", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  pointsRequired: integer("points_required").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  imageUrl: text("image_url"),
});

export const insertRewardPointsSchema = createInsertSchema(rewardPointsTable).omit({ id: true, updatedAt: true });
export type InsertRewardPoints = z.infer<typeof insertRewardPointsSchema>;
export type RewardPoints = typeof rewardPointsTable.$inferSelect;

export const insertPointTransactionSchema = createInsertSchema(pointTransactionsTable).omit({ id: true, createdAt: true });
export type InsertPointTransaction = z.infer<typeof insertPointTransactionSchema>;
export type PointTransaction = typeof pointTransactionsTable.$inferSelect;

export const insertRewardsCatalogSchema = createInsertSchema(rewardsCatalogTable).omit({ id: true });
export type InsertRewardsCatalog = z.infer<typeof insertRewardsCatalogSchema>;
export type RewardsCatalog = typeof rewardsCatalogTable.$inferSelect;
