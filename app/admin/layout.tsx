import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/shell";
import { getSession, myPermissions } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Staff area", template: "%s | Buyyst staff" }, robots: { index: false } };

const ROLE_LABEL = { customer: "Customer", admin: "Admin", super_admin: "Super Admin" };

/** Navigation only. Each page checks its own permission. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [session, permissions] = await Promise.all([getSession(), myPermissions()]);
  // Anyone who is not staff gets the page's own "not found" or sign-in redirect, with no staff menu around it.
  if (!session || !permissions.length) return <main>{children}</main>;
  return (
    <AdminShell permissions={permissions} who={{ name: session.profile.full_name || session.user.email, role: ROLE_LABEL[session.profile.role] }}>
      {children}
    </AdminShell>
  );
}
