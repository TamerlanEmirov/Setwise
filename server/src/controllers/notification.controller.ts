import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";

import { getNotifications } from "../services/notification.service";

export async function getNotificationsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized",
      });
    }

    const timeZone =
      typeof req.query.timeZone === "string"
        ? req.query.timeZone
        : "UTC";

    const notifications = await getNotifications(userId, timeZone);

    return res.status(200).json({
      status: "success",
      data: { notifications },
    });
  } catch (error) {
    if (
      error instanceof RangeError ||
      (error instanceof Error && error.message === "Invalid time zone specified")
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid time zone",
      });
    }

    next(error);
  }
}