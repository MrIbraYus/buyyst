import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/authentication/actions";
import { requireUser } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default async function AccountPage() {
  const { supabase, user } = await requireUser("/account");
  const count = async (table: string) => (await supabase.from(table).select("*", { count: "exact", head: true }).eq("user_id", user.id)).count ?? 0;
  const [{ data: profile }, orders, addresses] = await Promise.all([
    supabase.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle(), count("orders"), count("user_addresses"),
  ]);
  return (
    <>
      <PageTitle title={profile?.full_name ? `Hello, ${profile.full_name}` : "Your account"}>
        <form action={signOut}><Button variant="outline">Sign out</Button></form>
      </PageTitle>
      <p className="text-sm text-muted-foreground">{user.email} · {profile?.phone || "No phone number yet"}</p>
      <ul className="grid grid-cols-2 gap-3">
        <li className="rounded-card bg-forest p-5 text-lace"><Link href="/account/orders"><span className="block text-3xl font-bold">{orders}</span>Orders</Link></li>
        <li className="rounded-card bg-lime p-5 text-forest"><Link href="/account/addresses"><span className="block text-3xl font-bold">{addresses}</span>Saved addresses</Link></li>
      </ul>
      <p className="flex flex-wrap gap-4 text-sm font-semibold underline"><Link href="/wishlist">Wishlist</Link><Link href="/account/preorders">Preorders</Link><Link href="/account/support">Get help</Link></p>
    </>
  );
}
