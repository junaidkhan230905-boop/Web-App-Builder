import { Router, type IRouter, type Request, type Response } from "express";
import { eq, count } from "drizzle-orm";
import { db, usersTable, bookingsTable } from "@workspace/db";
import {
  GetAdminUsersResponse,
  DeleteUserParams,
  GetAdminStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isAdmin(req: Request): boolean {
  return !!req.session.userId && req.session.userRole === "admin";
}

router.get("/admin/users", async (req: Request, res: Response): Promise<void> => {
  if (!isAdmin(req)) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const users = await db.select().from(usersTable);
  res.json(GetAdminUsersResponse.parse(users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone ?? null,
    isVerified: u.isVerified,
    isApproved: u.isApproved,
    createdAt: u.createdAt.toISOString(),
  }))));
});

router.delete("/admin/users/:id", async (req: Request, res: Response): Promise<void> => {
  if (!isAdmin(req)) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteUserParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(usersTable).where(eq(usersTable.id, params.data.id));
  res.sendStatus(204);
});

router.get("/admin/stats", async (req: Request, res: Response): Promise<void> => {
  if (!isAdmin(req)) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const [usersCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "customer"));
  const [profsCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "professional"));
  const [totalBookings] = await db.select({ count: count() }).from(bookingsTable);
  const [pendingBookings] = await db.select({ count: count() }).from(bookingsTable).where(eq(bookingsTable.status, "pending"));
  const [completedBookings] = await db.select({ count: count() }).from(bookingsTable).where(eq(bookingsTable.status, "completed"));
  const [pendingApprovals] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.isApproved, false));

  res.json(GetAdminStatsResponse.parse({
    totalUsers: Number(usersCount.count),
    totalProfessionals: Number(profsCount.count),
    totalBookings: Number(totalBookings.count),
    pendingBookings: Number(pendingBookings.count),
    completedBookings: Number(completedBookings.count),
    pendingApprovals: Number(pendingApprovals.count),
  }));
});

export default router;
