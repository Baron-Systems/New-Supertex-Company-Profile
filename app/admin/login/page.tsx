import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded border border-line bg-white p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="New Supertex" className="h-9 w-auto" />
        <h1 className="mt-8 text-xl font-semibold text-navy">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate">Manage the products shown on the website.</p>
        <div className="mt-6"><LoginForm /></div>
      </div>
    </main>
  );
}
