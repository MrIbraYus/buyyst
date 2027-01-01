import { AccountNav } from "@/components/storefront/account-nav";
import { unreadCount } from "@/lib/auth";

/** Navigation only. Each page calls requireUser itself, because layouts are not re-run on every visit. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const unread = await unreadCount().catch(() => 0);
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <AccountNav unread={unread} />
      {children}
    </div>
  );
}
