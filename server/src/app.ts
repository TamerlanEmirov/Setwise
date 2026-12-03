
import "dotenv/config";

import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";

import authRoutes from "./routes/auth.routes";
import exerciseRoutes from "./routes/exercise.routes";
import sessionRoutes from "./routes/session.routes";
import setRoutes from "./routes/set.routes";
import myExerciseRoutes from "./routes/my-exercise.routes";
import statisticsRoutes from "./routes/statistics.routes";
import weeklyPlanRoutes from "./routes/weekly-plan.routes";
import notificationRoutes from "./routes/notification.routes";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(clerkMiddleware());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Setwise API is running",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api", sessionRoutes);
app.use("/api", setRoutes);
app.use("/api/my-exercises", myExerciseRoutes);
app.use("/api/exercises", statisticsRoutes);
app.use("/api/weekly-plan", weeklyPlanRoutes);
app.use("/api", notificationRoutes);
export default app;
