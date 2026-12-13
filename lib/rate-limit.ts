import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { createServiceSupabase } from "@/lib/supabase/service";

const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);

/**
 * Brute-force protection for the sign-in forms. Counts attempts in the database, per internet address and per account:
 *   - at most 15 attempts per 10 minutes from one address
 *   - at most 10 attempts per 15 minutes against one email
 * Only hashes are stored. If the counter itself fails, sign-in is allowed (never lock everyone out because of a fault).
 */
export async function allowLoginAttempt(area: "admin" | "master", email: string): Promise<boolean> {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
    const svc = createServiceSupabase();
    const [byIp, byAccount] = await Promise.all([
      svc.rpc("register_login_attempt", { p_key: `${area}:ip:${hash(ip)}`, p_limit: 15, p_window_seconds: 600 }),
      svc.rpc("register_login_attempt", { p_key: `${area}:acct:${hash(email.toLowerCase())}`, p_limit: 10, p_window_seconds: 900 }),
    ]);
    if (byIp.error || byAccount.error) { console.error("Sign-in rate limiter error:", byIp.error ?? byAccount.error); return true; }
    return byIp.data === true && byAccount.data === true;
  } catch (e) {
    console.error("Sign-in rate limiter failed:", e);
    return true;
  }
}

export const TOO_MANY_ATTEMPTS = "Too many sign-in attempts. Please wait about 15 minutes and try again.";
