import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteAddress, makeDefaultAddress } from "@/features/account/actions";
import { listAddresses } from "@/features/account/queries";
import { requireUser } from "@/lib/auth";
import { MapPin, Plus } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Saved addresses", robots: { index: false } };

export default async function Addresses() {
  const { db, user } = await requireUser("/account/addresses");
  const data = await listAddresses(db, user.id);
  return (
    <>
      <PageHeader icon={MapPin} title="Saved addresses" text="Where your orders should go.">
        <Button asChild variant="accent" className="w-full sm:w-auto"><Link href="/account/addresses/new"><Plus aria-hidden /> Add address</Link></Button>
      </PageHeader>
      {data.length === 0 && <EmptyState icon={MapPin} title="No saved addresses">Add one to make ordering quicker.</EmptyState>}
      <ul className="space-y-3">
        {data.map((a) => (
          <li key={a.id} className="rounded-card border bg-surface p-4">
            <p className="flex items-center gap-2 font-bold"><MapPin aria-hidden className="size-5 shrink-0 text-heading" />{a.recipient_name}{a.is_default && <Badge variant="available">Default</Badge>}</p>
            <p className="text-sm">{[a.street, a.city, a.region].filter(Boolean).join(", ")}</p>
            <p className="text-sm text-muted-foreground">{[a.ghana_post_gps, a.landmark].filter(Boolean).join(" · ")}</p>
            <div className="mt-3 flex flex-wrap items-start gap-2">
              <Button asChild variant="outline"><Link href={`/account/addresses/${a.id}`}>Edit</Link></Button>
              {!a.is_default && <form action={makeDefaultAddress}><input type="hidden" name="id" value={a.id} /><Button variant="ghost">Make default</Button></form>}
              <details>
                <summary className="flex h-11 cursor-pointer list-none items-center px-4 text-sm font-semibold text-destructive">Remove</summary>
                <form action={deleteAddress} className="mt-2"><input type="hidden" name="id" value={a.id} /><Button variant="destructive">Yes, remove it</Button></form>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
