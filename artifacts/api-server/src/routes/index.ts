import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import servicesRouter from "./services";
import bookingsRouter from "./bookings";
import professionalsRouter from "./professionals";
import notificationsRouter from "./notifications";
import adminRouter from "./admin";
import chatbotRouter from "./chatbot";
import profileRouter from "./profile";
import contactRouter from "./contact";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(servicesRouter);
router.use(bookingsRouter);
router.use(professionalsRouter);
router.use(notificationsRouter);
router.use(adminRouter);
router.use(chatbotRouter);
router.use(profileRouter);
router.use(contactRouter);

export default router;
