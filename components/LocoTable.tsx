import Link from "next/link"; import { LocoRow } from "@/lib/db";
export type PrivateMap = Record<number, { biu: string | null; hardware: string | null }>;
/** `priv` is only passed for signed-in staff; it adds the BIU and Hardware columns. */
export default function LocoTable({ rows, priv }: { rows: LocoRow[]; priv?: PrivateMap }) {
  if (!rows.length) return <p className="notice">No locomotives match these filters. Try removing a filter or checking the number.</p>;
  return <div className="table-wrap"><table className="data-table"><caption className="sr-only">Locomotives</caption>
    <thead><tr><th scope="col" className="num">Number</th><th scope="col">Class</th><th scope="col">Shed</th><th scope="col">Zone</th><th scope="col">Builder</th><th scope="col">Kavach</th>{priv && <><th scope="col" title="Visible to signed-in staff only">BIU</th><th scope="col" title="Visible to signed-in staff only">Hardware</th></>}</tr></thead><tbody>
    {rows.map(r => <tr key={r.number}><td className="num"><Link href={`/locos/${r.number}`}>{r.number}</Link></td>
      <td>{r.loco_classes ? <Link href={`/locomotives/${r.loco_classes.slug}`}>{r.loco_classes.code}</Link> : "—"}</td>
      <td>{r.sheds ? <><Link href={`/sheds/${r.sheds.code}`}>{r.sheds.code}</Link> <span className="text-gray-600">{r.sheds.name}</span></> : "—"}</td>
      <td>{r.zones ? <Link href={`/zones/${r.zones.code}`}>{r.zones.code}</Link> : "—"}</td>
      <td>{r.manufacturers?.code ?? "—"}</td><td>{r.kavach_make ?? "—"}</td>{priv && <><td>{priv[r.number]?.biu ?? "—"}</td><td>{priv[r.number]?.hardware ?? "—"}</td></>}</tr>)}</tbody></table></div>;
}
