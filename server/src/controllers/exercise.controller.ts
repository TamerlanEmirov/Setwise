import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { archiveExercise, createExercise, getExerciseById, getExercises, updateExercise } from "../services/exercise.service";
import { createExerciseSchema, updateExerciseSchema } from "../validators/exercise.validator";
import id from "zod/v4/locales/id.js";

export async function getExercisesController(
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

  try {
    const exercises = await getExercises(userId);

    res.status(200).json({
      status: "success",
      data: exercises,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      res.status(404).json({
        status: "error",
        message: "User not found",
      });
      return;
    }

    console.error("Failed to fetch exercises:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch exercises",
    });
  }
};
export async function createExerciseController(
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

  const validation = createExerciseSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid exercise data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const exercise = await createExercise(userId, validation.data);

    res.status(201).json({
      status: "success",
      message: "Exercise created successfully",
      data: exercise,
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

      if (error.message === "DUPLICATE_MUSCLE_GROUP") {
        res.status(400).json({
          status: "error",
          message: "Duplicate muscle groups are not allowed",
        });
        return;
      }

      if (error.message === "INVALID_MUSCLE_GROUP") {
        res.status(400).json({
          status: "error",
          message: "One or more muscle groups do not exist",
        });
        return;
      }
    }

    console.error("Failed to create exercise:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to create exercise",
    });
  }
};
export async function archiveExerciseController(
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

const exerciseId = req.params.id;

if (typeof exerciseId !== "string" || !exerciseId.trim()) {
  res.status(400).json({
    status: "error",
    message: "Invalid exercise ID",
  });
  return;
}
  try {
    const exercise = await archiveExercise(userId, exerciseId);

    res.status(200).json({
      status: "success",
      message: "Exercise archived successfully",
      data: exercise,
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

    console.error("Failed to archive exercise:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to archive exercise",
    });
  }
}
export async function updateExerciseController(
  req: Request,
  res: Response,
) {
  // 1. Authentication
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
    return;
  }

  // 2. Exercise ID yoxlanışı
  const exerciseId = req.params.id;

  if (typeof exerciseId !== "string" || !exerciseId.trim()) {
    res.status(400).json({
      status: "error",
      message: "Invalid exercise ID",
    });
    return;
  }

  // 3. Request body validation
  const validation = updateExerciseSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid request data",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    // 4. Service çağırışı
    const exercise = await updateExercise(
      userId,
      exerciseId,
      validation.data,
    );

    // 5. Success response
    res.status(200).json({
      status: "success",
      message: "Exercise updated successfully",
      data: exercise,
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

      if (error.message === "EXERCISE_NAME_TAKEN") {
        res.status(409).json({
          status: "error",
          message: "An exercise with this name already exists",
        });
        return;
      }

      if (error.message === "DUPLICATE_MUSCLE_GROUP") {
        res.status(400).json({
          status: "error",
          message: "Duplicate muscle groups are not allowed",
        });
        return;
      }

      if (error.message === "INVALID_MUSCLE_GROUP") {
        res.status(400).json({
          status: "error",
          message: "One or more muscle groups are invalid",
        });
        return;
      }
    }

    console.error("Failed to update exercise:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to update exercise",
    });
  }
}


export async function getExerciseByIdController(
  req: Request,
  res: Response,
) {
  try {
    const { userId, isAuthenticated } = getAuth(req);

    if (!isAuthenticated || !userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
    }

    const paramId = req.params.id;
    const id = Array.isArray(paramId) ? paramId[0] : paramId;

    if (!id) {
      return res.status(400).json({
        status: "error",
        message: "Exercise ID is required",
      });
    }

    const exercise = await getExerciseById(userId, id);

    return res.status(200).json({
      status: "success",
      data: exercise,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return res.status(404).json({
          status: "error",
          message: "User not found",
        });
      }

      if (error.message === "EXERCISE_NOT_FOUND") {
        return res.status(404).json({
          status: "error",
          message: "Exercise not found",
        });
      }
    }

    console.error("Get exercise by ID error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to get exercise",
    });
  }
}