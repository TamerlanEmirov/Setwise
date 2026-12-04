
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
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://setwise-umber.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.use(clerkMiddleware());
app.set("trust proxy", 1);
app.use(helmet());
app.use(express.json({ limit: "1mb" }));

const apiLimiter =rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);


// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    service: "Setwise API",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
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

app.use(notFoundHandler);
app.use(errorHandler);
export default app;
