import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ReloadOnStale } from "@/components/reload-on-stale";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ReloadOnStale />
      <AdminShell>{children}</AdminShell>
    </>
  );
}
