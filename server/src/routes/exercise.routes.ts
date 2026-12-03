import { Router } from "express";
import {
  getExercisesController,
  getExerciseByIdController,
  createExerciseController,
  updateExerciseController,
  archiveExerciseController,
} from "../controllers/exercise.controller";

const router = Router();

router.get("/", getExercisesController);
router.get("/:id", getExerciseByIdController);

router.post("/", createExerciseController);
router.patch("/:id", updateExerciseController);
router.delete("/:id", archiveExerciseController);

export default router;