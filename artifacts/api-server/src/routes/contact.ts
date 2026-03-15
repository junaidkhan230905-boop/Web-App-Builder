import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

router.post("/contact", async (req: Request, res: Response): Promise<void> => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    res.status(400).json({ error: "Name, email, and message are required." });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: "Please provide a valid email address." });
    return;
  }

  console.log(`[CONTACT FORM] From: ${name} <${email}> | Subject: ${subject || "General"}`);
  console.log(`[CONTACT FORM] Message: ${message}`);

  res.json({ message: "Thank you for your message. Our team will get back to you within 24 hours." });
});

export default router;
