import { NextResponse } from "next/server";
import { getStaff, PrivateInfo } from "@/lib/staff";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "private, no-store" };

/** BIU and hardware for one locomotive. Staff only; everyone else gets 401 and no data. */
export async function GET(_req: Request, props: { params: Promise<{ number: string }> }) {
  const params = await props.params;
  if (!/^\d{3,8}$/.test(params.number)) return NextResponse.json({ error: "Invalid number" }, { status: 400, headers: NO_STORE });

  const staff = await getStaff();
  if (!staff) return NextResponse.json({ staff: false }, { status: 401, headers: NO_STORE });

  const { data, error } = await staff.supabase
    .from("locomotives").select("loco_private(biu,hardware)").eq("number", Number(params.number)).maybeSingle();
  if (error) return NextResponse.json({ error: "Lookup failed" }, { status: 500, headers: NO_STORE });

  const raw = (data as any)?.loco_private;const p = (Array.isArray(raw) ? raw[0] : raw) as PrivateInfo | null | undefined;
  return NextResponse.json({ staff: true, data: { biu: p?.biu ?? null, hardware: p?.hardware ?? null } }, { headers: NO_STORE });
}
