
import { Router } from "express";

import { addMyExercise, getMyExercisesController, removeMyExerciseController } from "../controllers/my-exercise.controller";

const router = Router();
router.get("/", getMyExercisesController);
router.delete("/:exerciseId", removeMyExerciseController);

router.post("/:exerciseId", addMyExercise);

export default router;
