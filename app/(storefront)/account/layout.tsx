import Link from "next/link";
import { Button } from "@/components/ui/button";
import { unreadCount } from "@/lib/auth";

const LINKS = [
  ["/account", "Overview"], ["/account/orders", "Orders"], ["/account/preorders", "Pre-orders"], ["/account/notifications", "Notifications"],
  ["/wishlist", "Wishlist"], ["/account/addresses", "Addresses"], ["/account/profile", "Profile"],
];

/** Navigation only. Each page calls requireUser itself, because layouts are not re-run on every visit. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const unread = await unreadCount().catch(() => 0);
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <nav aria-label="Account" className="mb-6 flex gap-2 overflow-x-auto">
        {LINKS.map(([href, label]) => (
          <Button key={href} asChild variant="outline"><Link href={href}>{label}{href === "/account/notifications" && unread > 0 && ` (${unread})`}</Link></Button>
        ))}
      </nav>
      {children}
    </div>
  );
}
