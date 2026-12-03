
import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { syncUser } from "../services/auth.service";

export async function syncUserController(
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
    const user = await syncUser(userId);

    res.status(200).json({
      status: "success",
      message: "User synchronized successfully",
      user,
    });
  } catch (error) {
    console.error("User synchronization failed:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to synchronize user",
    });
  }
}
