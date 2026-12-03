
import { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import {
  getWeeklyPlan,
  addWeeklyPlanItem,
  updateWeeklyPlanItem,
  deleteWeeklyPlanItem,
  updateWeeklyPlanDay,
  getWeeklyPlanDays,
} from "../services/weekly-plan.service";

function getClerkId(req: Request) {
  const auth = getAuth(req);

  if (!auth.isAuthenticated || !auth.userId) {
    throw new Error("UNAUTHORIZED");
  }

  return auth.userId;
}

export async function getWeeklyPlanController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await getWeeklyPlan(getClerkId(req));

    res.json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}

export async function addWeeklyPlanItemController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { exerciseId, dayOfWeek } = req.body;

    if (
      typeof exerciseId !== "string" ||
      !Number.isInteger(dayOfWeek)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid exerciseId or dayOfWeek",
      });
    }

    const data = await addWeeklyPlanItem(getClerkId(req), {
      exerciseId,
      dayOfWeek,
    });

    res.status(201).json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}

export async function updateWeeklyPlanItemController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { dayOfWeek, order } = req.body;

    if (
      (dayOfWeek !== undefined && !Number.isInteger(dayOfWeek)) ||
      (order !== undefined &&
        (!Number.isInteger(order) || order < 0)) ||
      (dayOfWeek === undefined && order === undefined)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid update data",
      });
    }

    const data = await updateWeeklyPlanItem(
      getClerkId(req),
      Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
      { dayOfWeek, order },
    );

    res.json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}

export async function deleteWeeklyPlanItemController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await deleteWeeklyPlanItem(
      getClerkId(req),
      Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
    );

    res.json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}

export async function getWeeklyPlanDaysController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await getWeeklyPlanDays(getClerkId(req));
    res.json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}

export async function updateWeeklyPlanDayController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dayOfWeek = Number(req.params.dayOfWeek);
    const { name } = req.body;

    if (
      !Number.isInteger(dayOfWeek) ||
      typeof name !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid day or name",
      });
    }

    const data = await updateWeeklyPlanDay(
      getClerkId(req),
      dayOfWeek,
      name,
    );

    res.json({ status: "success", data });
  } catch (error) {
    next(error);
  }
}