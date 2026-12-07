import { searchLocos, Filters } from "@/lib/db"; import LocoTable, { PrivateMap } from "./LocoTable"; import Pager from "./Pager";
import { getStaff } from "@/lib/staff";

export default async function ListedLocos({ base, filters }: { base: string; filters: Filters }) {
  const { rows, total, page } = await searchLocos(filters);
  const { page: _p, ...rest } = filters;

  // BIU and hardware: only for signed-in staff. Public visitors never trigger this query.
  let priv: PrivateMap | undefined;
  const staff = rows.length ? await getStaff() : null;
  if (staff) {
    const { data } = await staff.supabase.from("locomotives").select("number,loco_private(biu,hardware)").in("number", rows.map(r => r.number));
    priv = {};
    for (const d of (data ?? []) as any[]) priv[d.number] = { biu: d.loco_private?.biu ?? null, hardware: d.loco_private?.hardware ?? null };
  }

  return <><Pager base={base} params={rest as Record<string,string|undefined>} page={page} total={total} /><LocoTable rows={rows} priv={priv} /></>;
}
