import { Request, Response, NextFunction } from "express";
import {
  verifyCredentials,
  createContextClient,
  createAdminClient,
} from "@supabase/server/core";

/**
 * Express middleware that verifies the Supabase JWT from the Authorization
 * header and attaches Supabase clients to the request.
 *
 * How it works:
 * 1. Reads the Bearer token from the Authorization header
 * 2. Passes it to verifyCredentials() which validates the JWT against
 *    Supabase's JWKS (resolved automatically from SUPABASE_JWKS_URL in .env)
 * 3. On success: creates an RLS-scoped client + admin client, attaches both
 *    plus the user claims to req
 * 4. On failure: returns 401 with the error message
 *
 * Usage in routes:
 *   router.get("/protected", requireAuth, (req, res) => {
 *     const userId = req.userClaims.id;
 *     const { data } = await req.supabase.from("items").select();
 *   });
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Extract the Bearer token from Express's request headers
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    // Extract the apikey header (used for publishable/secret key auth modes)
    const apikey = (req.headers["apikey"] as string) ?? null;

    // Verify credentials using @supabase/server/core
    // This validates the JWT against the JWKS and checks the auth mode
    const { data: auth, error } = await verifyCredentials(
      { token, apikey },
      { auth: "user" },
    );

    if (error) {
      res.status(error.status || 401).json({
        success: false,
        message: error.message,
        code: error.code,
      });
      return;
    }

    // Create an RLS-scoped Supabase client bound to the verified user
    req.supabase = createContextClient({
      auth: { token: auth!.token, keyName: auth!.keyName },
    });

    // Create an admin client that bypasses RLS
    req.supabaseAdmin = createAdminClient();

    // Attach user claims for easy access in route handlers
    req.userClaims = {
      id: auth!.userClaims!.id,
      email: auth!.userClaims!.email ?? undefined,
      role: auth!.userClaims!.role ?? "authenticated",
      appMetadata: auth!.userClaims!.appMetadata ?? {},
      userMetadata: auth!.userClaims!.userMetadata ?? {},
    };

    next();
  } catch (err) {
    next(err);
  }
}
