import { Router, Request, Response } from "express";

const router = Router();

// GET /api
router.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, data: "Welcome to the Sage API" });
});

// GET /api/health
router.get("/health", (_req: Request, res: Response) => {
  res.json({
    success: true,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
