import type { NextFunction, Request, Response } from "express";
import { getAuth } from "@clerk/express";

import {
  createSession,
  deleteSession,
  finishSession,
  getDashboardData,
  getSessionById,
  getSessions,
  getTodayTrainingData,
  updateSession,
} from "../services/session.service";

import { createSessionSchema, updateSessionSchema } from "../validators/session.validator";

export async function createSessionController(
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

  const exerciseId = req.params.exerciseId;

  if (typeof exerciseId !== "string" || !exerciseId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid exercise ID",
    });
    return;
  }

  const validation = createSessionSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid session data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const session = await createSession(
      userId,
      exerciseId,
      validation.data,
    );

    res.status(201).json({
      status: "success",
      message: "Session created successfully",
      data: session,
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

      if (error.message === "EXERCISE_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Exercise not found",
        });
        return;
      }
    }

    console.error("Failed to create session:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to create session",
    });
  }
};
export async function getSessionsController(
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

  const exerciseId = req.params.exerciseId;

  if (typeof exerciseId !== "string" || !exerciseId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid exercise ID",
    });
    return;
  }

  try {
    const sessions = await getSessions(userId, exerciseId);

    res.status(200).json({
      status: "success",
      data: sessions,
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

      if (error.message === "EXERCISE_NOT_FOUND") {
        res.status(404).json({
          status: "error",
          message: "Exercise not found",
        });
        return;
      }
    }

    console.error("Failed to fetch sessions:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch sessions",
    });
  }
};
export async function getSessionByIdController(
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

  const sessionId = req.params.id;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid session ID",
    });
    return;
  }

  try {
    const session = await getSessionById(userId, sessionId);

    res.status(200).json({
      status: "success",
      data: session,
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

    console.error("Failed to fetch session:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch session",
    });
  }
};

export async function updateSessionController(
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

  const sessionId = req.params.id;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid session ID",
    });
    return;
  }

  const validation = updateSessionSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid session data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const session = await updateSession(
      userId,
      sessionId,
      validation.data,
    );

    res.status(200).json({
      status: "success",
      message: "Session updated successfully",
      data: session,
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

    console.error("Failed to update session:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to update session",
    });
  }
};
export async function deleteSessionController(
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

  const sessionId = req.params.id;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid session ID",
    });
    return;
  }

  try {
    const session = await deleteSession(userId, sessionId);

    res.status(200).json({
      status: "success",
      message: "Session deleted successfully",
      data: session,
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

    console.error("Failed to delete session:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to delete session",
    });
  }
};


export async function finishSessionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { isAuthenticated, userId } = getAuth(req);

    if (!isAuthenticated || !userId) {
      res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
      return;
    }

    const clerkId = userId;
    const sessionId = req.params.id;

    if (typeof sessionId !== "string") {
      res.status(400).json({
        status: "error",
        message: "Invalid session ID",
      });
      return;
    }

    const session = await finishSession(clerkId, sessionId);

    res.status(200).json({
      status: "success",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};


export async function getDashboardDataController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { isAuthenticated, userId } = getAuth(req);

    if (!isAuthenticated || !userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
    }

    const data = await getDashboardData(userId);

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (error) {
    next(error);
  }
}


export async function getTodayTrainingController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { isAuthenticated, userId } = getAuth(req);

    if (!isAuthenticated || !userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
    }

    const timeZone =
      typeof req.query.timeZone === "string"
        ? req.query.timeZone
        : "UTC";

    const data = await getTodayTrainingData(userId, timeZone);

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_TIMEZONE"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid timezone",
      });
    }

    next(error);
  }
}