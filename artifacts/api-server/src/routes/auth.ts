import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db, usersTable, otpVerificationsTable } from "@workspace/db";
import {
  RegisterBody,
  LoginBody,
  VerifyOtpBody,
  ResendOtpBody,
  GetCurrentUserResponse,
  LoginResponse,
  VerifyOtpResponse,
  LogoutResponse,
  ResendOtpResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    isVerified: user.isVerified,
    isApproved: user.isApproved,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/register", async (req: Request, res: Response): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, password, role, phone, categoryId } = parsed.data;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const isAdmin = email === "admin@localservicemarket.com";

  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    role: isAdmin ? "admin" : role,
    phone: phone ?? null,
    categoryId: categoryId ?? null,
    isVerified: false,
    isApproved: role === "customer" || isAdmin,
  }).returning();

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await db.delete(otpVerificationsTable).where(eq(otpVerificationsTable.userId, user.id));
  await db.insert(otpVerificationsTable).values({
    userId: user.id,
    otpHash,
    expiresAt,
    attempts: 0,
    used: false,
  });

  console.log(`[OTP] User ${email} OTP: ${otp}`);

  res.status(201).json(LoginResponse.parse({
    user: formatUser(user),
    message: `Registration successful. OTP sent to ${email}. (Demo OTP: ${otp})`,
  }));
});

router.post("/auth/verify-otp", async (req: Request, res: Response): Promise<void> => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { email, otp } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(400).json({ error: "User not found" });
    return;
  }

  const [otpRecord] = await db.select().from(otpVerificationsTable)
    .where(eq(otpVerificationsTable.userId, user.id));

  if (!otpRecord || otpRecord.used) {
    res.status(400).json({ error: "No active OTP found. Please request a new one." });
    return;
  }

  if (new Date() > otpRecord.expiresAt) {
    res.status(400).json({ error: "OTP has expired. Please request a new one." });
    return;
  }

  if (otpRecord.attempts >= 5) {
    res.status(400).json({ error: "Too many attempts. Please request a new OTP." });
    return;
  }

  const inputHash = hashOtp(otp);
  if (inputHash !== otpRecord.otpHash) {
    await db.update(otpVerificationsTable)
      .set({ attempts: otpRecord.attempts + 1 })
      .where(eq(otpVerificationsTable.id, otpRecord.id));
    res.status(400).json({ error: "Invalid OTP" });
    return;
  }

  await db.update(otpVerificationsTable).set({ used: true }).where(eq(otpVerificationsTable.id, otpRecord.id));
  const [updated] = await db.update(usersTable)
    .set({ isVerified: true })
    .where(eq(usersTable.id, user.id))
    .returning();

  req.session.userId = updated.id;
  req.session.userRole = updated.role;

  res.json(VerifyOtpResponse.parse({
    user: formatUser(updated),
    message: "Account verified successfully! Welcome to Local Service Market.",
  }));
});

router.post("/auth/resend-otp", async (req: Request, res: Response): Promise<void> => {
  const parsed = ResendOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
  if (!user) {
    res.status(400).json({ error: "User not found" });
    return;
  }

  if (user.isVerified) {
    res.status(400).json({ error: "Account already verified" });
    return;
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await db.delete(otpVerificationsTable).where(eq(otpVerificationsTable.userId, user.id));
  await db.insert(otpVerificationsTable).values({
    userId: user.id,
    otpHash,
    expiresAt,
    attempts: 0,
    used: false,
  });

  console.log(`[OTP] Resend OTP for ${parsed.data.email}: ${otp}`);

  res.json(ResendOtpResponse.parse({
    message: `New OTP sent to ${parsed.data.email}. (Demo OTP: ${otp})`,
  }));
});

router.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (!user.isVerified) {
    res.status(401).json({ error: "Please verify your account first. Check your email for OTP." });
    return;
  }

  if (user.role === "professional" && !user.isApproved) {
    res.status(401).json({ error: "Your professional account is pending admin approval." });
    return;
  }

  req.session.userId = user.id;
  req.session.userRole = user.role;

  res.json(LoginResponse.parse({
    user: formatUser(user),
    message: "Login successful. Welcome back!",
  }));
});

router.post("/auth/logout", async (req: Request, res: Response): Promise<void> => {
  req.session.destroy(() => {});
  res.json(LogoutResponse.parse({ message: "Logged out successfully" }));
});

router.get("/auth/me", async (req: Request, res: Response): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId));
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json(GetCurrentUserResponse.parse(formatUser(user)));
});

export default router;
