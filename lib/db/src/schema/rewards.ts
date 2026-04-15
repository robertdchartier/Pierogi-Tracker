import { pgTable, serial, integer, text, timestamp, boolean, varchar, real } from "drizzle-orm/pg-core";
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

export const userStreaksTable = pgTable("user_streaks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  visitCount: integer("visit_count").notNull().default(0),
  weekStartDate: varchar("week_start_date", { length: 10 }).notNull().default(""),
  lastVisitDate: varchar("last_visit_date", { length: 10 }).notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const nearRewardBoostsTable = pgTable("near_reward_boosts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  multiplier: real("multiplier").notNull().default(2.0),
  boostType: varchar("boost_type", { length: 20 }).notNull().default("near_reward"),
  expiresAt: timestamp("expires_at").notNull(),
  isUsed: boolean("is_used").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const mysteryRewardsTable = pgTable("mystery_rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  rewardType: varchar("reward_type", { length: 50 }).notNull(),
  rewardValue: varchar("reward_value", { length: 255 }).notNull(),
  grantedAt: timestamp("granted_at").notNull().defaultNow(),
  isUsed: boolean("is_used").notNull().default(false),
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

export type UserStreak = typeof userStreaksTable.$inferSelect;
export type NearRewardBoost = typeof nearRewardBoostsTable.$inferSelect;
export type MysteryReward = typeof mysteryRewardsTable.$inferSelect;
