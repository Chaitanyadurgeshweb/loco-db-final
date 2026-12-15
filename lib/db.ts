import { createClient } from "@supabase/supabase-js";
import { numberPrefixFilter } from "@/lib/number-search";
import { unstable_cache } from "next/cache";
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY must be set (see .env.example)");
export const db = createClient(url, key, { auth: { persistSession: false } });
export const PAGE_SIZE = 50;
export type LocoRow = { number: number; kavach_make: string | null; loco_classes: { code: string; slug: string } | null;
  sheds: { code: string; name: string } | null; zones: { code: string } | null; manufacturers: { code: string } | null };
export type Filters = { q?: string; cls?: string; zone?: string; shed?: string; mfr?: string; page?: number };

/** Public locomotive search. Results are cached for 60 seconds (and refreshed at once when a request is approved), because
 *  Next.js 15 no longer caches database reads by itself. Staff-only BIU/hardware is fetched separately and never cached here. */
export const searchLocos = (f: Filters) => searchLocosCached(f);
const searchLocosCached = unstable_cache(searchLocosUncached, ["search-locos-v1"], { revalidate: 60, tags: ["locos"] });
async function searchLocosUncached(f: Filters) {
  // manufacturers must be an INNER join when filtering on it, otherwise PostgREST keeps every locomotive and only blanks the embed.
  const mfrJoin = f.mfr ? "manufacturers!inner(code)" : "manufacturers(code)";
  let q = db.from("locomotives").select(
    `number,kavach_make,loco_classes${f.cls ? "!inner" : ""}(code,slug),sheds${f.shed ? "!inner" : ""}(code,name),zones${f.zone ? "!inner" : ""}(code),${mfrJoin}`, { count: "exact" });   // inner only when filtering, so locomotives with blank class/shed/zone still appear
  if (f.cls) q = q.eq("loco_classes.code", f.cls);
  if (f.shed) q = q.eq("sheds.code", f.shed);
  if (f.zone) q = q.eq("zones.code", f.zone);
  if (f.mfr) q = q.eq("manufacturers.code", f.mfr);
  const digits = f.q?.replace(/\D/g, "");
  const nf = numberPrefixFilter(digits); if (nf) q = q.or(nf);   // partial loco-number match, 3 to 8 digit numbers
  const page = Math.max(1, f.page ?? 1), from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await q.order("number").range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as unknown as LocoRow[], total: count ?? 0, page };
}
export const textMatches = unstable_cache(textMatchesUncached, ["text-matches-v1"], { revalidate: 3600, tags: ["reference"] });
async function textMatchesUncached(term: string) {
  const t = term.replace(/[%,()]/g, "").trim();
  const [c, s] = await Promise.all([
    db.from("loco_classes").select("code,slug").ilike("code", `%${t.replace(/[-\s]/g, "")}%`).limit(20),
    db.from("sheds").select("code,name").or(`name.ilike.%${t}%,code.ilike.%${t}%`).limit(20)]);
  return { classes: c.data ?? [], sheds: s.data ?? [] };
}
export const options = unstable_cache(optionsUncached, ["site-options-v1"], { revalidate: 3600, tags: ["reference"] });
async function optionsUncached() {
  const [c, z, m] = await Promise.all([db.from("loco_classes").select("code,slug").order("code"),
    db.from("zones").select("code,name").order("code"), db.from("manufacturers").select("code").order("code")]);
  return { classes: c.data ?? [], zones: z.data ?? [], mfrs: m.data ?? [] };
}

/** Real row counts for the homepage (RLS already hides archived rows). Head requests: no rows are downloaded. */
export const getCounts = unstable_cache(getCountsUncached, ["site-counts-v1"], { revalidate: 600, tags: ["locos"] });
async function getCountsUncached() {
  const c = (t: string) => db.from(t).select("*", { count: "exact", head: true }).then(r => (r.error ? null : r.count));
  const [locomotives, classes, sheds, zones, manufacturers] = await Promise.all(
    ["locomotives", "loco_classes", "sheds", "zones", "manufacturers"].map(c));
  return { locomotives, classes, sheds, zones, manufacturers };
}
