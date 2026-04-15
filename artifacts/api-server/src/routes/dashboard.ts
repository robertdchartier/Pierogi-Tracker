import { Router, type IRouter } from "express";
import { eq, and, gte, asc, desc } from "drizzle-orm";
import { db, rewardPointsTable, pointTransactionsTable, eventsTable } from "@workspace/db";
import { requireAuth } from "../middleware/authGuard";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;

  const [balance] = await db
    .select()
    .from(rewardPointsTable)
    .where(eq(rewardPointsTable.userId, userId));

  const upcomingEvents = await db
    .select()
    .from(eventsTable)
    .where(and(eq(eventsTable.isActive, true), gte(eventsTable.startTime, new Date())))
    .orderBy(asc(eventsTable.startTime));

  const recentTransactions = await db
    .select()
    .from(pointTransactionsTable)
    .where(eq(pointTransactionsTable.userId, userId))
    .orderBy(desc(pointTransactionsTable.createdAt))
    .limit(5);

  const nextEvent = upcomingEvents[0] || null;

  res.json({
    pointsBalance: balance?.pointsBalance ?? 0,
    lifetimePoints: balance?.lifetimePoints ?? 0,
    nextEvent: nextEvent
      ? {
          id: nextEvent.id,
          name: nextEvent.name,
          locationName: nextEvent.locationName,
          lat: nextEvent.lat,
          lng: nextEvent.lng,
          startTime: nextEvent.startTime.toISOString(),
          endTime: nextEvent.endTime.toISOString(),
          description: nextEvent.description,
          orderUrl: nextEvent.orderUrl,
          isActive: nextEvent.isActive,
          createdAt: nextEvent.createdAt.toISOString(),
        }
      : null,
    upcomingEventsCount: upcomingEvents.length,
    recentTransactions: recentTransactions.map((t) => ({
      id: t.id,
      amount: t.amount,
      description: t.description,
      createdAt: t.createdAt.toISOString(),
    })),
  });
});

export default router;
