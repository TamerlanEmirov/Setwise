
import { Router } from "express";
import {
  getWeeklyPlanController,
  addWeeklyPlanItemController,
  updateWeeklyPlanItemController,
  deleteWeeklyPlanItemController,
  getWeeklyPlanDaysController,
  updateWeeklyPlanDayController,
} from "../controllers/weekly-plan.controller";

const router = Router();

router.get("/", getWeeklyPlanController);
router.post("/", addWeeklyPlanItemController);
router.patch("/:id", updateWeeklyPlanItemController);
router.delete("/:id", deleteWeeklyPlanItemController);
router.get("/days", getWeeklyPlanDaysController);
router.patch("/days/:dayOfWeek", updateWeeklyPlanDayController);

export default router;
