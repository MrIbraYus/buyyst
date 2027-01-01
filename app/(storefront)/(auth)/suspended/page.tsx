import type { Metadata } from "next";
import { ContactButtons } from "@/components/storefront/contact-buttons";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { getSession } from "@/lib/auth";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = { title: "Account suspended", robots: { index: false } };

export default async function Suspended() {
  const session = await getSession();
  return (
    <div className="mx-auto max-w-md px-4 pt-10 text-center">
      <span className="mx-auto mb-4 grid size-20 place-items-center rounded-full bg-tangerine/20 text-heading"><ShieldAlert aria-hidden className="size-10" /></span>
      <h1 className="text-2xl font-bold text-heading">This account is suspended</h1>
      <p className="mt-3 mb-6 text-muted-foreground">Contact us if you think this is a mistake.</p>
      <ContactButtons />
      {session && <form action={logout} className="mt-6"><Button variant="ghost">Sign out</Button></form>}
    </div>
  );
}
