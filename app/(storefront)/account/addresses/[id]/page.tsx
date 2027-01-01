import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AddressForm } from "@/features/account/forms";
import { listAddresses } from "@/features/account/queries";
import { getFulfilment } from "@/features/catalogue/queries";
import { requireUser } from "@/lib/auth";
import { safeNext } from "@/lib/redirect";
import { MapPin } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Address", robots: { index: false } };

/** Adds an address at /new, or edits one of the customer's own. */
export default async function Address({ params, searchParams }: PageProps<"/account/addresses/[id]">) {
  const next = safeNext((await searchParams).next, "/account/addresses");
  const { id } = await params;
  const { db, user, profile } = await requireUser(`/account/addresses/${encodeURIComponent(id)}`);
  const isNew = id === "new";
  const found = isNew ? null : (await listAddresses(db, user.id)).find((a) => a.id === id);
  if (!isNew && !found) notFound();
  const { zones } = await getFulfilment();
  return (
    <>
      <PageHeader icon={MapPin} title={isNew ? "Add an address" : "Edit address"} text="Choose your area so we can work out delivery." />
      <Card>
        <AddressForm next={next} id={found?.id ?? null} areas={zones.map(({ id, name, region }) => ({ id, name, region }))}
          values={{ recipient_name: found?.recipient_name ?? profile.full_name, region: found?.region ?? "", zone_id: found?.zone_id ?? "", city: found?.city ?? "", street: found?.street ?? "", is_default: found?.is_default ?? false }} />
      </Card>
    </>
  );
}
