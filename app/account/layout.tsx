import Link from "next/link";
import StorefrontLayout from "../(storefront)/layout";

const LINKS = [["", "Overview"], ["/orders", "Orders"], ["/preorders", "Preorders"], ["/addresses", "Addresses"], ["/notifications", "Notifications"], ["/support", "Support"], ["/profile", "Profile"], ["/settings", "Settings"]];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <StorefrontLayout>
      <nav aria-label="Account sections" className="no-scrollbar flex gap-2 overflow-x-auto">
        {LINKS.map(([path, label]) => <Link key={path} href={`/account${path}`} className="shrink-0 rounded-full border bg-surface px-4 py-2 text-sm font-semibold">{label}</Link>)}
      </nav>
      {children}
    </StorefrontLayout>
  );
}
