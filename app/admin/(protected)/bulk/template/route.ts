import { getAdmin } from "@/lib/auth"; import { buildTemplate } from "@/lib/bulk";
export const dynamic = "force-dynamic";
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return new Response("Unauthorised", { status: 401 });
  const [b, h] = await Promise.all([admin.supabase.from("biu_options").select("value").order("value"), admin.supabase.from("hardware_options").select("value").order("value")]);
  const opts = { biu: ((b.data ?? []) as { value: string }[]).map(x => x.value), hardware: ((h.data ?? []) as { value: string }[]).map(x => x.value) };
  return new Response(buildTemplate(opts), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="loco_bulk_upload_template.xlsx"', "Cache-Control": "no-store" } });
}
