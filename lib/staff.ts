import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Returns a Supabase client acting AS THE SIGNED-IN USER, but only if that user may SEE BIU and hardware:
 * an Administrator, a Master Admin, or a read-only "User"/"Management" account. Public visitors get null.
 * The database enforces the same rule (RLS on loco_private), so this is a second lock, not the only one.
 */
export async function getStaff() {
  const supabase = await createServerSupabase();
  const { data: { user }, error } = await supabase.auth.getUser(); // verified with Supabase Auth
  if (error || !user) return null;
  const [a, m, v] = await Promise.all([supabase.rpc("is_admin"), supabase.rpc("is_master_admin"), supabase.rpc("is_viewer")]);
  if (a.data !== true && m.data !== true && v.data !== true) return null;
  return { supabase, user };
}

export type PrivateInfo = { biu: string | null; hardware: string | null };
