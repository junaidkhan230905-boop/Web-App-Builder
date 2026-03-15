import { Router, type IRouter, type Request, type Response } from "express";
import { SendChatbotMessageBody, SendChatbotMessageResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function getRuleBasedReply(message: string): string {
  const msg = message.toLowerCase().trim();

  if (/\b(hi|hello|hey|howdy|greetings)\b/.test(msg)) {
    return "Hello! Welcome to Local Service Market. How can I help you today?";
  }
  if (/\b(book|booking|reserve|schedule)\b/.test(msg)) {
    return "You can book a service from your customer dashboard. Browse categories like Plumbing, Electrical, Cleaning and choose a date/time that works for you!";
  }
  if (/\b(price|cost|fee|charge|rate|how much)\b/.test(msg)) {
    return "Pricing varies by service provider. Contact the professional after booking for detailed pricing information.";
  }
  if (/\b(cancel|cancellation|refund)\b/.test(msg)) {
    return "You can cancel a booking before it's accepted by a professional from 'My Bookings' in your customer dashboard.";
  }
  if (/\b(agent|human|support|representative|talk to someone)\b/.test(msg)) {
    return "Our support team will contact you shortly. You can also reach us at support@localservicemarket.com.";
  }
  if (/\b(service|services|offer|available)\b/.test(msg)) {
    return "We offer a wide range of home services including Plumbing, Electrical, Cleaning, Carpentry, Painting, AC Repair, and more! Browse all categories on our homepage.";
  }
  if (/\b(contact|email|phone|reach)\b/.test(msg)) {
    return "You can reach us at support@localservicemarket.com. We're available Monday to Friday, 9 AM - 6 PM.";
  }
  if (/\b(professional|worker|technician)\b/.test(msg)) {
    return "Our professionals are vetted and approved by our admin team. Each professional specializes in a specific service category.";
  }
  if (/\b(register|sign up|create account|join)\b/.test(msg)) {
    return "You can register as a Customer or Service Professional from our Register page. Customers can book immediately, while professionals go through an approval process.";
  }
  if (/\b(status|track|tracking|update)\b/.test(msg)) {
    return "You can track your booking status in real-time from 'My Bookings' in your dashboard. Statuses include: Pending, Accepted, In Progress, Completed, and Cancelled.";
  }

  return "I'm not sure about that. Type 'agent' to connect with a human support representative, or try asking about our services, booking, pricing, or account registration.";
}

router.post("/chatbot/message", async (req: Request, res: Response): Promise<void> => {
  const parsed = SendChatbotMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const reply = getRuleBasedReply(parsed.data.message);
  res.json(SendChatbotMessageResponse.parse({ reply }));
});

export default router;
