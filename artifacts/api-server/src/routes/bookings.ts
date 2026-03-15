import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and, or, isNull } from "drizzle-orm";
import { db, bookingsTable, bookingStatusHistoryTable, usersTable, categoriesTable } from "@workspace/db";
import {
  GetBookingsResponse,
  CreateBookingBody,
  GetBookingParams,
  GetBookingResponse,
  UpdateBookingStatusParams,
  UpdateBookingStatusBody,
  UpdateBookingStatusResponse,
  AssignBookingParams,
  AssignBookingBody,
  AssignBookingResponse,
} from "@workspace/api-zod";
import { createNotification } from "../lib/notifications.js";

const router: IRouter = Router();

function genBookingId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LSM-${ts}-${rand}`;
}

async function enrichBooking(booking: typeof bookingsTable.$inferSelect) {
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, booking.categoryId));
  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, booking.customerId));
  let professional = null;
  if (booking.professionalId) {
    [professional] = await db.select().from(usersTable).where(eq(usersTable.id, booking.professionalId));
  }
  return {
    id: booking.id,
    bookingId: booking.bookingId,
    categoryId: booking.categoryId,
    categoryName: category?.name ?? null,
    customerId: booking.customerId,
    customerName: customer?.name ?? null,
    professionalId: booking.professionalId ?? null,
    professionalName: professional?.name ?? null,
    status: booking.status,
    address: booking.address,
    description: booking.description ?? null,
    scheduledAt: booking.scheduledAt.toISOString(),
    createdAt: booking.createdAt.toISOString(),
  };
}

router.get("/bookings", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { status } = req.query;
  const role = req.session.userRole;
  const userId = req.session.userId;

  let bookings;

  if (role === "admin") {
    bookings = await db.select().from(bookingsTable);
  } else if (role === "customer") {
    bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.customerId, userId));
  } else if (role === "professional") {
    const [prof] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!prof?.categoryId) {
      res.json([]);
      return;
    }
    bookings = await db.select().from(bookingsTable).where(
      and(
        eq(bookingsTable.categoryId, prof.categoryId),
        or(
          eq(bookingsTable.status, "pending"),
          eq(bookingsTable.professionalId, userId)
        )
      )
    );
  } else {
    res.json([]);
    return;
  }

  if (status && typeof status === "string") {
    bookings = bookings.filter(b => b.status === status);
  }

  const enriched = await Promise.all(bookings.map(enrichBooking));
  res.json(GetBookingsResponse.parse(enriched));
});

router.post("/bookings", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId || req.session.userRole !== "customer") {
    res.status(403).json({ error: "Customer access required" });
    return;
  }

  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const bookingId = genBookingId();
  const [booking] = await db.insert(bookingsTable).values({
    bookingId,
    categoryId: parsed.data.categoryId,
    customerId: req.session.userId,
    address: parsed.data.address,
    description: parsed.data.description ?? null,
    scheduledAt: new Date(parsed.data.scheduledAt),
    status: "pending",
  }).returning();

  await db.insert(bookingStatusHistoryTable).values({
    bookingId: booking.id,
    status: "pending",
    note: "Booking created",
  });

  await createNotification(req.session.userId, `Booking ${bookingId} placed successfully. Waiting for a professional.`);

  const enriched = await enrichBooking(booking);
  res.status(201).json(enriched);
});

router.get("/bookings/:id", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetBookingParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, booking.categoryId));
  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, booking.customerId));
  let professional = null;
  if (booking.professionalId) {
    [professional] = await db.select().from(usersTable).where(eq(usersTable.id, booking.professionalId));
  }

  const history = await db.select().from(bookingStatusHistoryTable)
    .where(eq(bookingStatusHistoryTable.bookingId, booking.id));

  const detail = {
    id: booking.id,
    bookingId: booking.bookingId,
    categoryId: booking.categoryId,
    categoryName: category?.name ?? null,
    customerId: booking.customerId,
    customerName: customer?.name ?? null,
    customerEmail: customer?.email ?? null,
    customerPhone: customer?.phone ?? null,
    professionalId: booking.professionalId ?? null,
    professionalName: professional?.name ?? null,
    professionalEmail: professional?.email ?? null,
    professionalPhone: professional?.phone ?? null,
    status: booking.status,
    address: booking.address,
    description: booking.description ?? null,
    scheduledAt: booking.scheduledAt.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    statusHistory: history.map(h => ({
      status: h.status,
      note: h.note ?? null,
      createdAt: h.createdAt.toISOString(),
    })),
  };

  res.json(GetBookingResponse.parse(detail));
});

router.patch("/bookings/:id/status", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateBookingStatusParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateBookingStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const role = req.session.userRole;
  const userId = req.session.userId;
  const { status, note } = parsed.data;

  const allowedTransitions: Record<string, string[]> = {
    customer: ["cancelled"],
    professional: ["accepted", "rejected", "in_progress", "completed"],
    admin: ["accepted", "rejected", "in_progress", "completed", "cancelled"],
  };

  if (!allowedTransitions[role]?.includes(status)) {
    res.status(403).json({ error: "Not allowed to set this status" });
    return;
  }

  if (role === "customer" && booking.customerId !== userId) {
    res.status(403).json({ error: "Not your booking" });
    return;
  }

  if (role === "professional" && booking.professionalId !== userId && status === "in_progress") {
    res.status(403).json({ error: "Not your booking" });
    return;
  }

  const updateData: Partial<typeof bookingsTable.$inferInsert> = { status };
  if (status === "accepted") {
    updateData.professionalId = userId;
    updateData.status = "accepted";
  }

  const [updated] = await db.update(bookingsTable).set(updateData).where(eq(bookingsTable.id, booking.id)).returning();

  await db.insert(bookingStatusHistoryTable).values({
    bookingId: booking.id,
    status,
    note: note ?? null,
  });

  await createNotification(booking.customerId, `Your booking ${booking.bookingId} status updated to: ${status}`);
  if (booking.professionalId && booking.professionalId !== userId) {
    await createNotification(booking.professionalId, `Booking ${booking.bookingId} status updated to: ${status}`);
  }

  const enriched = await enrichBooking(updated);
  res.json(UpdateBookingStatusResponse.parse(enriched));
});

router.patch("/bookings/:id/assign", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId || req.session.userRole !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AssignBookingParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = AssignBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const [updated] = await db.update(bookingsTable).set({
    professionalId: parsed.data.professionalId,
    status: "assigned",
  }).where(eq(bookingsTable.id, booking.id)).returning();

  await db.insert(bookingStatusHistoryTable).values({
    bookingId: booking.id,
    status: "assigned",
    note: "Manually assigned by admin",
  });

  await createNotification(booking.customerId, `Your booking ${booking.bookingId} has been assigned to a professional.`);
  await createNotification(parsed.data.professionalId, `You have been assigned booking ${booking.bookingId}.`);

  const enriched = await enrichBooking(updated);
  res.json(AssignBookingResponse.parse(enriched));
});

export default router;
