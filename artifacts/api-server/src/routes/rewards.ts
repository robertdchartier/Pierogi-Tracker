import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, rewardPointsTable, pointTransactionsTable, rewardsCatalogTable } from "@workspace/db";
import {
  AddPointsBody,
  RedeemRewardBody,
  ListTransactionsQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middleware/authGuard";

const router: IRouter = Router();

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
    .where(eq(rewardsCatalogTable.isActive, true));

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

router.post("/rewards/add-points", requireAuth, async (req, res): Promise<void> => {
  const parsed = AddPointsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId, amount, description } = parsed.data;

  await db.insert(pointTransactionsTable).values({ userId, amount, description });

  const [existing] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, userId));

  let updated;
  if (existing) {
    [updated] = await db
      .update(rewardPointsTable)
      .set({
        pointsBalance: existing.pointsBalance + amount,
        lifetimePoints: amount > 0 ? existing.lifetimePoints + amount : existing.lifetimePoints,
        updatedAt: new Date(),
      })
      .where(eq(rewardPointsTable.userId, userId))
      .returning();
  } else {
    [updated] = await db
      .insert(rewardPointsTable)
      .values({
        userId,
        pointsBalance: Math.max(0, amount),
        lifetimePoints: Math.max(0, amount),
      })
      .returning();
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

  await db
    .update(rewardPointsTable)
    .set({
      pointsBalance: balance.pointsBalance - reward.pointsRequired,
      updatedAt: new Date(),
    })
    .where(eq(rewardPointsTable.userId, req.session.userId!));

  res.json({ message: `Successfully redeemed: ${reward.name}` });
});

export default router;
