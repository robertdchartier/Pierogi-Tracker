import { Router, type IRouter } from "express";
import { eq, and, gte, asc } from "drizzle-orm";
import { db, eventsTable } from "@workspace/db";
import {
  CreateEventBody,
  UpdateEventBody,
  GetEventParams,
  UpdateEventParams,
  DeleteEventParams,
  ListEventsQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middleware/authGuard";

const router: IRouter = Router();

function formatEvent(event: typeof eventsTable.$inferSelect) {
  return {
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
  };
}

router.get("/events", async (req, res): Promise<void> => {
  const params = ListEventsQueryParams.safeParse(req.query);
  const includePast = params.success ? params.data.includePast : false;

  const conditions = [eq(eventsTable.isActive, true)];
  if (!includePast) {
    conditions.push(gte(eventsTable.endTime, new Date()));
  }

  const events = await db
    .select()
    .from(eventsTable)
    .where(and(...conditions))
    .orderBy(asc(eventsTable.startTime));

  res.json(events.map(formatEvent));
});

router.get("/events/next", async (_req, res): Promise<void> => {
  const [event] = await db
    .select()
    .from(eventsTable)
    .where(and(eq(eventsTable.isActive, true), gte(eventsTable.startTime, new Date())))
    .orderBy(asc(eventsTable.startTime))
    .limit(1);

  res.json({ event: event ? formatEvent(event) : null });
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const params = GetEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.id, params.data.id));

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(formatEvent(event));
});

router.post("/events", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db
    .insert(eventsTable)
    .values({
      ...parsed.data,
      startTime: new Date(parsed.data.startTime),
      endTime: new Date(parsed.data.endTime),
    })
    .returning();

  res.status(201).json(formatEvent(event));
});

router.patch("/events/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.startTime) updateData.startTime = new Date(parsed.data.startTime);
  if (parsed.data.endTime) updateData.endTime = new Date(parsed.data.endTime);

  const [event] = await db
    .update(eventsTable)
    .set(updateData)
    .where(eq(eventsTable.id, params.data.id))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(formatEvent(event));
});

router.delete("/events/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db
    .update(eventsTable)
    .set({ isActive: false })
    .where(eq(eventsTable.id, params.data.id))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json({ message: "Event deleted" });
});

export default router;
