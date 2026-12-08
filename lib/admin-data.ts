import type { SupabaseClient } from "@supabase/supabase-js";
import { PAGE_SIZE } from "@/lib/db"; import { numberPrefixFilter } from "@/lib/number-search";

export type AdminFilters = { q?: string; cls?: string; zone?: string; shed?: string; mfr?: string; state?: "active" | "archived"; page?: number };
export type AdminRow = { number: number; archived: boolean; verification: string; updated_at: string;
  loco_classes: { code: string } | null; sheds: { code: string } | null; zones: { code: string } | null; manufacturers: { code: string } | null };

/** Server-side filtering + pagination, run as the signed-in admin (RLS lets admins see archived rows). */
export async function adminSearch(sb: SupabaseClient, f: AdminFilters) {
  const mfrJoin = f.mfr ? "manufacturers!inner(code)" : "manufacturers(code)";
  let q = sb.from("locomotives").select(
    `number,archived,verification,updated_at,loco_classes${f.cls ? "!inner" : ""}(code),sheds${f.shed ? "!inner" : ""}(code),zones${f.zone ? "!inner" : ""}(code),${mfrJoin}`, { count: "exact" });
  if (f.cls) q = q.eq("loco_classes.code", f.cls);
  if (f.shed) q = q.eq("sheds.code", f.shed);
  if (f.zone) q = q.eq("zones.code", f.zone);
  if (f.mfr) q = q.eq("manufacturers.code", f.mfr);
  if (f.state) q = q.eq("archived", f.state === "archived");
  const digits = f.q?.replace(/\D/g, "");
  const nf = numberPrefixFilter(digits); if (nf) q = q.or(nf);
  const page = Math.max(1, f.page ?? 1), from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await q.order("number").range(from, from + PAGE_SIZE - 1);
  if (error) return { rows: [] as AdminRow[], total: 0, page, error: error.message };
  return { rows: (data ?? []) as unknown as AdminRow[], total: count ?? 0, page, error: null as string | null };
}

export async function formOptions(sb: SupabaseClient) {
  const [c, s, z, m, bo, ho] = await Promise.all([
    sb.from("loco_classes").select("id,code").order("code"), sb.from("sheds").select("id,code,name").order("code"),
    sb.from("zones").select("id,code,name").order("code"), sb.from("manufacturers").select("id,code,name").order("code"),
    sb.from("biu_options").select("value").order("value"), sb.from("hardware_options").select("value").order("value")]);
  return { classes: (c.data ?? []) as { id: number; code: string }[], sheds: (s.data ?? []) as { id: number; code: string; name: string }[],
    zones: (z.data ?? []) as { id: number; code: string; name: string }[], manufacturers: (m.data ?? []) as { id: number; code: string; name: string | null }[],
    biuOptions: ((bo.data ?? []) as { value: string }[]).map(x => x.value), hardwareOptions: ((ho.data ?? []) as { value: string }[]).map(x => x.value) };
}
