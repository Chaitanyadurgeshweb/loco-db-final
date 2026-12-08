import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer, ACCOUNT_TYPE_LABEL } from "@/lib/viewer-auth";
import { signOutViewer } from "./actions";

export const metadata = { title: "My account", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const v = await getViewer();
  if (!v) redirect("/admin/login");
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1>My account</h1>
        <p className="text-gray-600">Read-only access.</p>
      </div>
      <table className="kv-table"><tbody>
        <tr><th scope="row">Signed in as</th><td className="break-all">{v.user.email}</td></tr>
        {v.username && <tr><th scope="row">Username</th><td>{v.username}</td></tr>}
        <tr><th scope="row">Account type</th><td><span className="badge badge-source_listed">{ACCOUNT_TYPE_LABEL[v.accountType] ?? v.accountType}</span></td></tr>
      </tbody></table>
      <p className="notice">
        You can see the <strong>BIU</strong> and <strong>Hardware</strong> details of locomotives: as extra columns in search results and on each
        locomotive page. This account cannot add, edit or approve anything.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/search" className="btn btn-primary">Search locomotives</Link>
        <form action={signOutViewer}><button type="submit" className="btn">Sign out</button></form>
      </div>
    </div>
  );
}
