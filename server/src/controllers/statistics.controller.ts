
import type { Request, Response, NextFunction } from "express";
import { getExerciseStatistics } from "../services/statistics.service";
import { getAuth } from "@clerk/express";
const validMetrics = ["e1rm", "volume", "weight", "reps"] as const;
const validRanges = ["1m", "3m", "6m", "1y", "all"] as const;

export async function getExerciseStatisticsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
const auth = getAuth(req);

if (!auth.isAuthenticated || !auth.userId) {
  return res.status(401).json({
    status: "error",
    message: "Unauthorized",
  });
}

const clerkId = auth.userId;
    const exerciseId = req.params.exerciseId;

    if (typeof exerciseId !== "string") {
      return res.status(400).json({
        status: "error",
        message: "Invalid exercise ID",
      });
    }

    const metric = req.query.metric ?? "e1rm";
    const range = req.query.range ?? "6m";
    const setNumberQuery = req.query.setNumber ?? "all";

    if (
      typeof metric !== "string" ||
      !validMetrics.includes(metric as (typeof validMetrics)[number])
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid statistics metric",
      });
    }

    if (
      typeof range !== "string" ||
      !validRanges.includes(range as (typeof validRanges)[number])
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid date range",
      });
    }

    let setNumber: number | null = null;

    if (setNumberQuery !== "all") {
      if (
        typeof setNumberQuery !== "string" ||
        !/^[1-9]\d*$/.test(setNumberQuery)
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid set number",
        });
      }

setNumber = Number(setNumberQuery);

if (!Number.isSafeInteger(setNumber) || setNumber > 100) {
  return res.status(400).json({
    status: "error",
    message: "Invalid set number",
  });
}    }

    const data = await getExerciseStatistics(
      clerkId,
      exerciseId,
      {
        metric: metric as (typeof validMetrics)[number],
        range: range as (typeof validRanges)[number],
        setNumber,
      },
    );

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (error) {
    next(error);
  }
}
