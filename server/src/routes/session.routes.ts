import { Router } from "express";

import {
  createSessionController,
  getSessionsController,
  getSessionByIdController,
  updateSessionController,
  deleteSessionController,
  finishSessionController,
  getDashboardDataController,
  getTodayTrainingController,
} from "../controllers/session.controller";

const router = Router();

router.post(
  "/exercises/:exerciseId/sessions",
  createSessionController,
);

router.get(
  "/exercises/:exerciseId/sessions",
  getSessionsController,
);

router.get("/sessions/:id", getSessionByIdController);

router.patch("/sessions/:id", updateSessionController);
router.delete("/sessions/:id", deleteSessionController);
router.patch("/sessions/:id/finish", finishSessionController);
router.get("/dashboard", getDashboardDataController);
router.get("/dashboard/today", getTodayTrainingController);
    
export default router;