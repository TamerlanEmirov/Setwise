
import { Request, Response } from "express";
import { getAuth } from "@clerk/express";

import { addExerciseToMyExercises, getMyExercises, removeMyExercise } from "../services/my-exercise.service";

export async function addMyExercise(
  req: Request,
  res: Response,
) {
  const { userId: clerkId } = getAuth(req);
  const { exerciseId } = req.params;

  if (Array.isArray(exerciseId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid exerciseId",
    });
  }

  // 1. İstifadəçinin authentication yoxlaması
  if (!clerkId) {
    return res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
  }

  try {
    // 2. Service-i çağırırıq
    const userExercise = await addExerciseToMyExercises(
      clerkId,
      exerciseId,
    );

    // 3. Uğurlu nəticə
    return res.status(200).json({
      status: "success",
      data: userExercise,
    });
  } catch (error) {
    // 4. Gözlənilən xətalar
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

    // 5. Digər, gözlənilməyən xətalar
    console.error("Add exercise error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to add exercise",
    });
  }
}


export async function getMyExercisesController(
  req: Request,
  res: Response,
) {
  const { userId: clerkId } = getAuth(req);

  if (!clerkId) {
    return res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
  }

  try {
    const exercises = await getMyExercises(clerkId);

    return res.status(200).json({
      status: "success",
      data: exercises,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    console.error("Get my exercises error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to fetch exercises",
    });
  }
};

export async function removeMyExerciseController(
  req: Request,
  res: Response,
) {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
    }

    const { exerciseId } = req.params;

    if (Array.isArray(exerciseId)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid exerciseId",
      });
    }

    await removeMyExercise(userId, exerciseId);

    return res.status(200).json({
      status: "success",
      message: "Exercise removed successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return res.status(404).json({
          status: "error",
          message: "User not found",
        });
      }

      if (error.message === "EXERCISE_NOT_IN_COLLECTION") {
        return res.status(404).json({
          status: "error",
          message: "Exercise not found in your collection",
        });
      }
    }

    return res.status(500).json({
      status: "error",
      message: "Failed to remove exercise",
    });
  }
}