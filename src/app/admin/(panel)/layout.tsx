import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { countNewLeads } from "@/lib/leads";
import { logOutAction } from "../actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="bg-forest text-white">
        <div className="container-site flex min-h-16 items-center justify-between gap-4">
          <Link href="/admin" className="inline-flex min-h-11 items-center font-bold">
            <span className="sm:hidden">DB admin</span>
            <span className="hidden sm:inline">Design Buddies admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm whitespace-nowrap sm:gap-5">
            <span className="hidden text-white/70 sm:inline">{admin.username}</span>
            <a href="/" target="_blank" className="inline-flex min-h-11 items-center hover:underline">
              View website
            </a>
            <form action={logOutAction}>
              <button type="submit" className="min-h-11 whitespace-nowrap hover:underline">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <AdminNav newLeads={await countNewLeads()} />
      <main className="container-site flex-1 py-8">{children}</main>
    </>
  );
}
