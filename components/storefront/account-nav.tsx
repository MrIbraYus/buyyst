"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Clock, Heart, LayoutGrid, MapPin, Package, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/account", label: "Overview", icon: LayoutGrid },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/preorders", label: "Pre-orders", icon: Clock },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/profile", label: "Profile", icon: UserRound },
];

export function AccountNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Account" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/account" ? path === href : path.startsWith(href);
        return (
          <Button key={href} asChild variant={active ? "default" : "outline"}>
            {/* The open tab is brought into view, however far along the row it sits. */}
            <Link href={href} aria-current={active ? "page" : undefined} ref={active ? (a) => a?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}>
              <Icon aria-hidden />{label}{href === "/account/notifications" && unread > 0 && ` (${unread})`}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}
