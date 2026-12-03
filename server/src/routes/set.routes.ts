
import { Router } from "express";

import {
  createSetController,
  getSetsController,
  updateSetController,
  deleteSetController,
} from "../controllers/set.controller";

const router = Router();

router.post("/sessions/:sessionId/sets", createSetController);
router.get("/sessions/:sessionId/sets", getSetsController);

router.patch("/sets/:id", updateSetController);
router.delete("/sets/:id", deleteSetController);

export default router;
