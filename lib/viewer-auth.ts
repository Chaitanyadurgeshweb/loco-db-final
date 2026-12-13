import { createServerSupabase } from "@/lib/supabase/server";

export const ACCOUNT_TYPE_LABEL: Record<string, string> = { user: "User", management: "Management" };

/** The signed-in read-only account (type "user" or "management"), or null. Never true for Administrators or Master Admins. */
export async function getViewer() {
  const supabase = await createServerSupabase();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const { data: ok } = await supabase.rpc("is_viewer");
  if (ok !== true) return null;
  const { data: row } = await supabase.from("viewer_users").select("username,account_type").eq("user_id", user.id).maybeSingle();
  return { supabase, user, username: (row?.username as string | undefined) ?? "", accountType: (row?.account_type as string | undefined) ?? "user" };
}
