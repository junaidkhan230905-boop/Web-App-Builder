import { Router, type IRouter, type Request, type Response } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, categoriesTable } from "@workspace/db";
import {
  GetProfessionalsResponse,
  ApproveProfessionalParams,
  ApproveProfessionalBody,
  ApproveProfessionalResponse,
} from "@workspace/api-zod";
import { createNotification } from "../lib/notifications.js";

const router: IRouter = Router();

router.get("/professionals", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId || req.session.userRole !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const professionals = await db.select().from(usersTable).where(eq(usersTable.role, "professional"));

  const enriched = await Promise.all(professionals.map(async (prof) => {
    let categoryName = null;
    if (prof.categoryId) {
      const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, prof.categoryId));
      categoryName = cat?.name ?? null;
    }
    return {
      id: prof.id,
      name: prof.name,
      email: prof.email,
      phone: prof.phone ?? null,
      categoryId: prof.categoryId ?? null,
      categoryName,
      isApproved: prof.isApproved,
      isVerified: prof.isVerified,
      createdAt: prof.createdAt.toISOString(),
    };
  }));

  res.json(GetProfessionalsResponse.parse(enriched));
});

router.patch("/professionals/:id/approve", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId || req.session.userRole !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ApproveProfessionalParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = ApproveProfessionalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db.update(usersTable)
    .set({ isApproved: parsed.data.approved })
    .where(eq(usersTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Professional not found" });
    return;
  }

  const statusText = parsed.data.approved ? "approved" : "rejected";
  await createNotification(updated.id, `Your professional account has been ${statusText} by admin.`);

  let categoryName = null;
  if (updated.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, updated.categoryId));
    categoryName = cat?.name ?? null;
  }

  res.json(ApproveProfessionalResponse.parse({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    phone: updated.phone ?? null,
    categoryId: updated.categoryId ?? null,
    categoryName,
    isApproved: updated.isApproved,
    isVerified: updated.isVerified,
    createdAt: updated.createdAt.toISOString(),
  }));
});

export default router;
