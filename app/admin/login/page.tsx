import { redirect } from "next/navigation"; import LoginForm from "@/components/admin/LoginForm"; import AuthShell from "@/components/auth/AuthShell"; import { getAdmin } from "@/lib/auth"; import { getViewer } from "@/lib/viewer-auth";
export const metadata = { title: "Administrator sign-in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function LoginPage(props: { searchParams: Promise<{ reason?: string }> }) {
  const searchParams = await props.searchParams;
  if (await getAdmin()) redirect("/admin");
  if (await getViewer()) redirect("/account");
  return <AuthShell variant="admin">
    {searchParams.reason === "forbidden" && <p role="alert" className="notice notice-warn mb-4 max-w-sm">Please sign in with an administrator account to continue.</p>}
    <LoginForm /></AuthShell>;
}
