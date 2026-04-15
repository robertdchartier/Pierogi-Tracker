import { Router, type IRouter } from "express";
import { eq, and, gte } from "drizzle-orm";
import { db, notificationPreferencesTable, eventsTable } from "@workspace/db";
import { UpdateNotificationPreferencesBody } from "@workspace/api-zod";
import { requireAuth } from "../middleware/authGuard";

const router: IRouter = Router();

router.get("/notifications/preferences", requireAuth, async (req, res): Promise<void> => {
  const [prefs] = await db
    .select()
    .from(notificationPreferencesTable)
    .where(eq(notificationPreferencesTable.userId, req.session.userId!));

  if (!prefs) {
    const [created] = await db
      .insert(notificationPreferencesTable)
      .values({ userId: req.session.userId! })
      .returning();

    res.json({
      id: created.id,
      zipCode: created.zipCode,
      radiusMiles: created.radiusMiles,
      notificationsEnabled: created.notificationsEnabled,
    });
    return;
  }

  res.json({
    id: prefs.id,
    zipCode: prefs.zipCode,
    radiusMiles: prefs.radiusMiles,
    notificationsEnabled: prefs.notificationsEnabled,
  });
});

router.patch("/notifications/preferences", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateNotificationPreferencesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(notificationPreferencesTable)
    .where(eq(notificationPreferencesTable.userId, req.session.userId!));

  let prefs;
  if (existing) {
    [prefs] = await db
      .update(notificationPreferencesTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(notificationPreferencesTable.userId, req.session.userId!))
      .returning();
  } else {
    [prefs] = await db
      .insert(notificationPreferencesTable)
      .values({ userId: req.session.userId!, ...parsed.data })
      .returning();
  }

  res.json({
    id: prefs.id,
    zipCode: prefs.zipCode,
    radiusMiles: prefs.radiusMiles,
    notificationsEnabled: prefs.notificationsEnabled,
  });
});

// Future: Connect to push notification service (Firebase FCM or OneSignal) here
router.post("/notifications/check-radius", requireAuth, async (req, res): Promise<void> => {
  const [prefs] = await db
    .select()
    .from(notificationPreferencesTable)
    .where(eq(notificationPreferencesTable.userId, req.session.userId!));

  if (!prefs || !prefs.zipCode) {
    res.json([]);
    return;
  }

  const zipCoords: Record<string, { lat: number; lng: number }> = {
    "80202": { lat: 39.7525, lng: -104.9995 },
    "80203": { lat: 39.7312, lng: -104.9826 },
    "80204": { lat: 39.7369, lng: -105.0208 },
    "80205": { lat: 39.7584, lng: -104.9644 },
    "80206": { lat: 39.7386, lng: -104.9505 },
    "80209": { lat: 39.7102, lng: -104.9691 },
    "80210": { lat: 39.6865, lng: -104.9621 },
    "80211": { lat: 39.7735, lng: -105.0153 },
    "80212": { lat: 39.7769, lng: -105.0447 },
    "80218": { lat: 39.7311, lng: -104.9753 },
  };

  const userCoords = zipCoords[prefs.zipCode] || { lat: 39.7392, lng: -104.9903 };
  const radiusMiles = prefs.radiusMiles || 10;

  const events = await db
    .select()
    .from(eventsTable)
    .where(and(eq(eventsTable.isActive, true), gte(eventsTable.endTime, new Date())));

  const filtered = events.filter((event) => {
    const distance = haversineDistance(userCoords.lat, userCoords.lng, event.lat, event.lng);
    return distance <= radiusMiles;
  });

  res.json(
    filtered.map((event) => ({
      id: event.id,
      name: event.name,
      locationName: event.locationName,
      lat: event.lat,
      lng: event.lng,
      startTime: event.startTime.toISOString(),
      endTime: event.endTime.toISOString(),
      description: event.description,
      orderUrl: event.orderUrl,
      isActive: event.isActive,
      createdAt: event.createdAt.toISOString(),
    })),
  );
});

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default router;
