
import { Router } from "express";
import { getExerciseStatisticsController } from "../controllers/statistics.controller";

const router = Router();

router.get(
  "/:exerciseId/statistics",
  getExerciseStatisticsController,
);

export default router;
