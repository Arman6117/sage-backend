import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

import apiRoutes from "./routes/api";
import authRoutes from "./routes/auth";

dotenv.config();

const app = express();
const PORT: number = parseInt(process.env.PORT || "5000", 10);

// --------------- Middleware ---------------
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --------------- Routes ---------------
app.use("/api", apiRoutes);
app.use("/api/auth", authRoutes);

// Health-check
app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Sage API is running 🚀" });
});

// --------------- Global error handler ---------------
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// --------------- Start server ---------------
app.listen(PORT, () => {
  console.log(`✅  Server listening on http://localhost:${PORT}`);
});
