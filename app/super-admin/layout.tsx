import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Super Admin", robots: { index: false } };

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell area="super-admin">{children}</DashboardShell>;
}
