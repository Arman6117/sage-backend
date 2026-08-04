import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/supabase-auth";

const router = Router();

// ---------- Public routes (no auth required) ----------

// GET /api/auth/me — returns the authenticated user's claims
// This is the primary endpoint the frontend calls to check "who am I?"
router.get("/me", requireAuth, (req: Request, res: Response) => {
  res.json({
    success: true,
    user: req.userClaims,
  });
});

export default router;
