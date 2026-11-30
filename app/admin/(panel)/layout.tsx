import Link from "next/link";
import { LogOut, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutAction } from "../actions";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const newRequests = await db.quoteRequest.count({ where: { handled: false } });
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-8">
            <Link href="/admin">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="New Supertex" className="h-8 w-auto" />
            </Link>
            <AdminNav newRequests={newRequests} variant="desktop" />
          </div>
          <div className="flex items-center gap-2">
            <a href="/ar" target="_blank" className="btn h-9 px-3 text-sm text-slate hover:text-navy"><ExternalLink className="h-4 w-4" /><span className="hidden sm:inline">View site</span></a>
            <form action={logoutAction}>
              <button className="btn h-9 border border-line px-3 text-sm text-navy hover:border-navy"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
            </form>
          </div>
        </div>
        <AdminNav newRequests={newRequests} variant="mobile" />
      </header>
      <main className="container py-6 md:py-10">{children}</main>
    </>
  );
}
