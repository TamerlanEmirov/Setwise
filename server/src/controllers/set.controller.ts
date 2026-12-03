
import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";

import {
  createSet,
  getSets,
  updateSet,
  deleteSet,
} from "../services/set.service";

import {
  createSetSchema,
  updateSetSchema,
} from "../validators/set.validator";

// Prisma unique constraint xətasını müəyyən edirik
function isDuplicateSetNumber(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

// CREATE SET
export async function createSetController(
  req: Request,
  res: Response,
) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
    return;
  }

  const sessionId = req.params.sessionId;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid session ID",
    });
    return;
  }

  const validation = createSetSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid set data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const set = await createSet(userId, sessionId, validation.data);

    res.status(201).json({
      status: "success",
      message: "Set created successfully",
      data: set,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      if (error.message === "SESSION_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Session not found",
        });
        return;
      }
    }

    if (isDuplicateSetNumber(error)) {
      res.status(409).json({
        status: "error",
        message: "This set number already exists in this session",
      });
      return;
    }

    console.error("Failed to create set:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to create set",
    });
  }
}

// GET SETS
export async function getSetsController(
  req: Request,
  res: Response,
) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
    return;
  }

  const sessionId = req.params.sessionId;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid session ID",
    });
    return;
  }

  try {
    const sets = await getSets(userId, sessionId);

    res.status(200).json({
      status: "success",
      data: sets,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      if (error.message === "SESSION_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Session not found",
        });
        return;
      }
    }

    console.error("Failed to get sets:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to get sets",
    });
  }
}

// UPDATE SET
export async function updateSetController(
  req: Request,
  res: Response,
) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
    return;
  }

  const setId = req.params.id;

  if (typeof setId !== "string" || !setId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid set ID",
    });
    return;
  }

  const validation = updateSetSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid set data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const set = await updateSet(userId, setId, validation.data);

    res.status(200).json({
      status: "success",
      message: "Set updated successfully",
      data: set,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      if (error.message === "SET_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Set not found",
        });
        return;
      }
    }

    if (isDuplicateSetNumber(error)) {
      res.status(409).json({
        status: "error",
        message: "This set number already exists in this session",
      });
      return;
    }

    console.error("Failed to update set:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to update set",
    });
  }
}

// DELETE SET
export async function deleteSetController(
  req: Request,
  res: Response,
) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
    return;
  }

  const setId = req.params.id;

  if (typeof setId !== "string" || !setId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid set ID",
    });
    return;
  }

  try {
    await deleteSet(userId, setId);

    res.status(200).json({
      status: "success",
      message: "Set deleted successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      if (error.message === "SET_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Set not found",
        });
        return;
      }
    }

    console.error("Failed to delete set:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to delete set",
    });
  }
}
