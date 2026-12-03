import { Router } from "express";
import { getNotificationsController } from "../controllers/notification.controller";

const router = Router();

router.get("/notifications", getNotificationsController);

export default router;