import { Router, type IRouter } from "express";
import { eq, desc, and, gt, asc } from "drizzle-orm";
import {
  db,
  rewardPointsTable,
  pointTransactionsTable,
  rewardsCatalogTable,
  userStreaksTable,
  nearRewardBoostsTable,
  mysteryRewardsTable,
} from "@workspace/db";
import {
  AddPointsBody,
  RedeemRewardBody,
  ListTransactionsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middleware/authGuard";

const router: IRouter = Router();

function getWeekMonday(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getTier(lifetimePoints: number): string {
  if (lifetimePoints >= 10000) return "black";
  if (lifetimePoints >= 5000) return "gold";
  if (lifetimePoints >= 2000) return "silver";
  return "bronze";
}

function getTierLabel(tier: string): string {
  const labels: Record<string, string> = {
    bronze: "Bronze Member",
    silver: "Silver Member",
    gold: "Gold Member",
    black: "Black Card",
  };
  return labels[tier] ?? "Member";
}

function getNextTierPoints(lifetimePoints: number): number | null {
  if (lifetimePoints >= 10000) return null;
  if (lifetimePoints >= 5000) return 10000 - lifetimePoints;
  if (lifetimePoints >= 2000) return 5000 - lifetimePoints;
  return 2000 - lifetimePoints;
}

function getStreakMultiplier(visitCount: number): number {
  if (visitCount >= 5) return 2.0;
  if (visitCount >= 3) return 1.5;
  if (visitCount >= 2) return 1.2;
  return 1.0;
}

function getHoursUntilWeekReset(): number {
  const now = new Date();
  const nextMonday = new Date(now);
  const day = now.getDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  nextMonday.setDate(now.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  return Math.ceil((nextMonday.getTime() - now.getTime()) / (1000 * 60 * 60));
}

router.get("/rewards/balance", requireAuth, async (req, res): Promise<void> => {
  const [balance] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, req.session.userId!));

  if (!balance) {
    res.json({ pointsBalance: 0, lifetimePoints: 0 });
    return;
  }

  res.json({
    pointsBalance: balance.pointsBalance,
    lifetimePoints: balance.lifetimePoints,
  });
});

router.get("/rewards/status", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;

  const [balance] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, userId));

  const lifetimePoints = balance?.lifetimePoints ?? 0;
  const currentBalance = balance?.pointsBalance ?? 0;
  const tier = getTier(lifetimePoints);
  const tierLabel = getTierLabel(tier);
  const nextTierPoints = getNextTierPoints(lifetimePoints);

  const [streak] = await db
    .select()
    .from(userStreaksTable)
    .where(eq(userStreaksTable.userId, userId));

  const currentWeek = getWeekMonday(new Date());
  const visitCount =
    streak && streak.weekStartDate === currentWeek ? streak.visitCount : 0;
  const streakMultiplier = getStreakMultiplier(visitCount);
  const weekStartDate = streak?.weekStartDate ?? null;
  const lastVisitDate = streak?.lastVisitDate ?? null;
  const hoursUntilReset = getHoursUntilWeekReset();

  const now = new Date();
  const activeBoosts = await db
    .select()
    .from(nearRewardBoostsTable)
    .where(
      and(
        eq(nearRewardBoostsTable.userId, userId),
        eq(nearRewardBoostsTable.isUsed, false),
        gt(nearRewardBoostsTable.expiresAt, now),
      ),
    )
    .orderBy(desc(nearRewardBoostsTable.createdAt));

  const combinedBoostMultiplier = activeBoosts.reduce((acc, b) => acc * b.multiplier, 1.0);
  const nearRewardBoost = activeBoosts.find((b) => b.boostType === "near_reward") ?? null;
  const timeBased = activeBoosts.filter((b) => b.boostType === "time_based");
  const reportedBoostMultiplier = activeBoosts.length > 0 ? combinedBoostMultiplier : null;

  const catalog = await db
    .select()
    .from(rewardsCatalogTable)
    .where(eq(rewardsCatalogTable.isActive, true))
    .orderBy(asc(rewardsCatalogTable.pointsRequired));

  const nearestReward =
    catalog.find((item) => item.pointsRequired > currentBalance) ?? null;

  const unclaimedMysteries = await db
    .select()
    .from(mysteryRewardsTable)
    .where(
      and(
        eq(mysteryRewardsTable.userId, userId),
        eq(mysteryRewardsTable.isUsed, false),
      ),
    )
    .orderBy(desc(mysteryRewardsTable.grantedAt));

  res.json({
    tier,
    tierLabel,
    lifetimePoints,
    nextTierPoints,
    currentStreak: visitCount,
    streakMultiplier,
    weekStartDate,
    lastVisitDate,
    hoursUntilReset,
    nearestReward: nearestReward
      ? {
          name: nearestReward.name,
          pointsRequired: nearestReward.pointsRequired,
          deficit: nearestReward.pointsRequired - currentBalance,
        }
      : null,
    activeBoost:
      activeBoosts.length > 0
        ? {
            multiplier: reportedBoostMultiplier,
            expiresAt: activeBoosts[0].expiresAt.toISOString(),
          }
        : null,
    unclaimedMysteries: unclaimedMysteries.map((m) => ({
      id: m.id,
      rewardType: m.rewardType,
      rewardValue: m.rewardValue,
      grantedAt: m.grantedAt.toISOString(),
    })),
  });

  void nearRewardBoost;
  void timeBased;
});

router.get("/rewards/transactions", requireAuth, async (req, res): Promise<void> => {
  const params = ListTransactionsQueryParams.safeParse(req.query);
  const limit = params.success ? params.data.limit ?? 20 : 20;
  const offset = params.success ? params.data.offset ?? 0 : 0;

  const transactions = await db
    .select()
    .from(pointTransactionsTable)
    .where(eq(pointTransactionsTable.userId, req.session.userId!))
    .orderBy(desc(pointTransactionsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json(
    transactions.map((t) => ({
      id: t.id,
      amount: t.amount,
      description: t.description,
      createdAt: t.createdAt.toISOString(),
    })),
  );
});

router.get("/rewards/catalog", async (_req, res): Promise<void> => {
  const catalog = await db
    .select()
    .from(rewardsCatalogTable)
    .where(eq(rewardsCatalogTable.isActive, true))
    .orderBy(asc(rewardsCatalogTable.pointsRequired));

  res.json(
    catalog.map((item) => ({
      id: item.id,
      name: item.name,
      pointsRequired: item.pointsRequired,
      description: item.description,
      isActive: item.isActive,
      imageUrl: item.imageUrl,
    })),
  );
});

router.post("/rewards/add-points", requireAdmin, async (req, res): Promise<void> => {
  const parsed = AddPointsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId, amount, description } = parsed.data;

  if (amount <= 0) {
    res.status(400).json({ error: "Amount must be positive for add-points" });
    return;
  }

  const now = new Date();
  const currentWeek = getWeekMonday(now);
  const todayStr = getTodayStr();

  const [existingStreak] = await db
    .select()
    .from(userStreaksTable)
    .where(eq(userStreaksTable.userId, userId));

  let newVisitCount = 1;
  if (existingStreak) {
    if (existingStreak.weekStartDate === currentWeek) {
      if (existingStreak.lastVisitDate !== todayStr) {
        newVisitCount = existingStreak.visitCount + 1;
      } else {
        newVisitCount = existingStreak.visitCount;
      }
      await db
        .update(userStreaksTable)
        .set({ visitCount: newVisitCount, lastVisitDate: todayStr, updatedAt: now })
        .where(eq(userStreaksTable.userId, userId));
    } else {
      newVisitCount = 1;
      await db
        .update(userStreaksTable)
        .set({ visitCount: 1, weekStartDate: currentWeek, lastVisitDate: todayStr, updatedAt: now })
        .where(eq(userStreaksTable.userId, userId));
    }
  } else {
    await db.insert(userStreaksTable).values({
      userId,
      visitCount: 1,
      weekStartDate: currentWeek,
      lastVisitDate: todayStr,
    });
    newVisitCount = 1;
  }

  const streakMultiplier = getStreakMultiplier(newVisitCount);

  // Fetch ALL currently active boosts (stack them all)
  const activeBoosts = await db
    .select()
    .from(nearRewardBoostsTable)
    .where(
      and(
        eq(nearRewardBoostsTable.userId, userId),
        eq(nearRewardBoostsTable.isUsed, false),
        gt(nearRewardBoostsTable.expiresAt, now),
      ),
    );

  const combinedBoostMultiplier = activeBoosts.reduce((acc, b) => acc * b.multiplier, 1.0);
  const finalMultiplier = streakMultiplier * combinedBoostMultiplier;
  const finalAmount =
    finalMultiplier > 1.0 ? Math.round(amount * finalMultiplier) : amount;

  const descriptionWithBonus =
    finalMultiplier > 1.0
      ? `${description} (${finalMultiplier.toFixed(2).replace(/\.?0+$/, "")}× boost!)`
      : description;

  await db.insert(pointTransactionsTable).values({
    userId,
    amount: finalAmount,
    description: descriptionWithBonus,
  });

  const [existing] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, userId));

  let updated;
  if (existing) {
    [updated] = await db
      .update(rewardPointsTable)
      .set({
        pointsBalance: existing.pointsBalance + finalAmount,
        lifetimePoints: existing.lifetimePoints + finalAmount,
        updatedAt: now,
      })
      .where(eq(rewardPointsTable.userId, userId))
      .returning();
  } else {
    [updated] = await db
      .insert(rewardPointsTable)
      .values({ userId, pointsBalance: finalAmount, lifetimePoints: finalAmount })
      .returning();
  }

  // Only consume one-shot near_reward boosts (not time-based mystery boosts)
  const nearRewardBoosts = activeBoosts.filter((b) => b.boostType === "near_reward");
  for (const boost of nearRewardBoosts) {
    await db
      .update(nearRewardBoostsTable)
      .set({ isUsed: true })
      .where(eq(nearRewardBoostsTable.id, boost.id));
  }

  const newBalance = updated.pointsBalance;
  const catalog = await db
    .select()
    .from(rewardsCatalogTable)
    .where(eq(rewardsCatalogTable.isActive, true));

  const nearThreshold = catalog.some(
    (item) =>
      newBalance < item.pointsRequired &&
      item.pointsRequired - newBalance <= item.pointsRequired * 0.2,
  );

  if (nearThreshold) {
    // Re-check for active near_reward boost after consumption
    const [existingNearBoost] = await db
      .select()
      .from(nearRewardBoostsTable)
      .where(
        and(
          eq(nearRewardBoostsTable.userId, userId),
          eq(nearRewardBoostsTable.boostType, "near_reward"),
          eq(nearRewardBoostsTable.isUsed, false),
          gt(nearRewardBoostsTable.expiresAt, now),
        ),
      )
      .limit(1);

    if (!existingNearBoost) {
      const boostExpiry = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await db.insert(nearRewardBoostsTable).values({
        userId,
        multiplier: 2.0,
        boostType: "near_reward",
        expiresAt: boostExpiry,
      });
    }
  }

  res.json({
    pointsBalance: updated.pointsBalance,
    lifetimePoints: updated.lifetimePoints,
  });
});

router.post("/rewards/redeem", requireAuth, async (req, res): Promise<void> => {
  const parsed = RedeemRewardBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [reward] = await db
    .select()
    .from(rewardsCatalogTable)
    .where(eq(rewardsCatalogTable.id, parsed.data.rewardId));

  if (!reward) {
    res.status(404).json({ error: "Reward not found" });
    return;
  }

  const [balance] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, req.session.userId!));

  if (!balance || balance.pointsBalance < reward.pointsRequired) {
    res.status(400).json({ error: "Insufficient points" });
    return;
  }

  await db.insert(pointTransactionsTable).values({
    userId: req.session.userId!,
    amount: -reward.pointsRequired,
    description: `Redeemed: ${reward.name}`,
  });

  const [updatedBalance] = await db
    .update(rewardPointsTable)
    .set({
      pointsBalance: balance.pointsBalance - reward.pointsRequired,
      updatedAt: new Date(),
    })
    .where(eq(rewardPointsTable.userId, req.session.userId!))
    .returning();

  const allRewards = await db
    .select()
    .from(rewardsCatalogTable)
    .where(eq(rewardsCatalogTable.isActive, true))
    .orderBy(asc(rewardsCatalogTable.pointsRequired));

  const lowestPoints = allRewards.length > 0 ? allRewards[0].pointsRequired : 50;

  const mysteryTypes: Array<{ type: string; value: string; bonusPoints?: number }> = [
    {
      type: "free_topping",
      value: `Free Topping Unlocked — +120 bonus points credited!`,
      bonusPoints: 120,
    },
    {
      type: "free_side",
      value: `Free Side Unlocked — +${lowestPoints} bonus points credited!`,
      bonusPoints: lowestPoints,
    },
    {
      type: "boost_48h",
      value: "48-Hour 1.5× Point Boost activated — your next visits earn 1.5× points!",
    },
  ];

  const chosen = mysteryTypes[Math.floor(Math.random() * mysteryTypes.length)];

  const [insertedMystery] = await db
    .insert(mysteryRewardsTable)
    .values({
      userId: req.session.userId!,
      rewardType: chosen.type,
      rewardValue: chosen.value,
    })
    .returning();

  if (chosen.bonusPoints) {
    await db.insert(pointTransactionsTable).values({
      userId: req.session.userId!,
      amount: chosen.bonusPoints,
      description: `Mystery Bonus: ${chosen.type === "free_topping" ? "Free Topping" : "Free Side"}`,
    });
    await db
      .update(rewardPointsTable)
      .set({
        pointsBalance: updatedBalance.pointsBalance + chosen.bonusPoints,
        lifetimePoints: balance.lifetimePoints + chosen.bonusPoints,
        updatedAt: new Date(),
      })
      .where(eq(rewardPointsTable.userId, req.session.userId!));
  } else if (chosen.type === "boost_48h") {
    const boostExpiry = new Date(Date.now() + 48 * 60 * 60 * 1000);
    await db.insert(nearRewardBoostsTable).values({
      userId: req.session.userId!,
      multiplier: 1.5,
      boostType: "time_based",
      expiresAt: boostExpiry,
    });
  }

  res.json({
    message: `Successfully redeemed: ${reward.name}`,
    mysteryReward: {
      id: insertedMystery.id,
      rewardType: insertedMystery.rewardType,
      rewardValue: insertedMystery.rewardValue,
      grantedAt: insertedMystery.grantedAt.toISOString(),
    },
  });
});

export default router;
