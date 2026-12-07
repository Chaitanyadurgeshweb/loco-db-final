"use client";
import { useEffect, useState } from "react";

type Info = { biu: string | null; hardware: string | null };

/** Fetched after the page loads, so the public page stays cached. Renders nothing unless a signed-in Administrator or Master Admin is viewing. */
export default function RestrictedInfo({ number }: { number: number }) {
  const [info, setInfo] = useState<Info | null>(null);

  useEffect(() => {
    let off = false;
    fetch(`/api/loco-private/${number}`, { credentials: "same-origin", cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(j => { if (!off && j?.staff) setInfo(j.data ?? { biu: null, hardware: null }); })
      .catch(() => {});
    return () => { off = true; };
  }, [number]);

  if (!info) return null;
  return (
    <section aria-labelledby="h-restricted" className="mt-2">
      <h2 id="h-restricted">Restricted information</h2>
      <p className="hint mb-2">Visible to signed-in Administrators and Master Admins only.</p>
      <table className="kv-table"><tbody>
        <tr><th scope="row">BIU</th><td>{info.biu ?? "—"}</td></tr>
        <tr><th scope="row">Hardware</th><td>{info.hardware ?? "—"}</td></tr>
      </tbody></table>
    </section>
  );
}
