import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Extends the Express Request interface with Supabase context
 * injected by the supabase-auth middleware.
 *
 * - supabase:      RLS-scoped client (respects the caller's JWT permissions)
 * - supabaseAdmin: Admin client (bypasses RLS — use for privileged operations)
 * - userClaims:    Parsed JWT claims (id, email, role, etc.)
 */
declare global {
  namespace Express {
    interface Request {
      supabase: SupabaseClient;
      supabaseAdmin: SupabaseClient;
      userClaims: {
        id: string;
        email?: string;
        role: string;
        appMetadata: Record<string, unknown>;
        userMetadata: Record<string, unknown>;
      };
    }
  }
}
