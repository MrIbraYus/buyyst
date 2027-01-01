import type { Metadata } from "next";
import { MapPin, Phone, Truck } from "lucide-react";
import { ContactForm, PickupForm, ZoneForm } from "@/features/admin/forms";
import { PageHeader, Pager } from "@/features/admin/list";
import { paginate } from "@/features/admin/queries";
import { getContact } from "@/features/catalogue/queries";
import { requirePermission } from "@/lib/auth";
import { cedis, phoneLabel } from "@/lib/format";

import { rows } from "@/lib/db";
import type { Pickup, Zone } from "@/lib/types";

export const metadata: Metadata = { title: "Settings" };

export default async function Delivery({ searchParams }: PageProps<"/admin/delivery">) {
  const params = await searchParams;
  const { db } = await requirePermission("settings.manage", "/admin/delivery");
  const [pickupRows, zoneRows, contact] = await Promise.all([
    rows<Pickup & { updated_at: string }>(db.collection("pickup_locations")), rows<Zone & { updated_at: string }>(db.collection("delivery_zones")), getContact(),
  ]);
  const pickups = pickupRows.sort((a, b) => a.name.localeCompare(b.name));
  const zones = zoneRows.sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name));
  const coverage = (contact as { coverage?: string }).coverage ?? "";
  const card = "rounded-card border bg-surface";
  const points = paginate(pickups, params.points), areas = paginate(zones, params.page);
  const heading = "flex items-center gap-2 text-lg font-bold text-heading";
  // The key resets a form after it saves.
  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Contact details, pickup points and delivery fees." />
      <section className="space-y-3">
        <h2 className={heading}><Phone aria-hidden className="size-5" />Contact details</h2>
        <div className={`${card} p-4`}><ContactForm values={{ phone: contact.phone, whatsapp: contact.whatsapp, email: contact.email ?? "", coverage }} /></div>
      </section>
      <section className="space-y-3">
        <h2 className={heading}><MapPin aria-hidden className="size-5" />Pickup points</h2>
        {points.items.map((p) => (
          <details key={p.id} className={card}>
            <summary className="cursor-pointer p-4"><span className="font-semibold">{p.name}</span>{!p.is_active && " (hidden)"}<span className="block text-sm text-muted-foreground">{p.address} · {phoneLabel(p.contact_phone)}</span></summary>
            <div className="p-4 pt-0"><PickupForm key={p.updated_at} id={p.id} values={{ name: p.name, address: p.address, opening_hours: p.opening_hours, contact_phone: p.contact_phone, instructions: p.instructions, is_active: p.is_active }} /></div>
          </details>
        ))}
        <details className={card} open={!pickups.length}>
          <summary className="cursor-pointer p-4 font-semibold">Add a pickup point</summary>
          <div className="p-4 pt-0"><PickupForm key={pickups.length} id={null} values={{ name: "", address: "", opening_hours: "", contact_phone: "", instructions: "", is_active: true }} /></div>
        </details>
        <Pager base="/admin/delivery" params={params} name="points" {...points} />
      </section>
      <section className="space-y-3">
        <h2 className={heading}><Truck aria-hidden className="size-5" />Delivery areas</h2>
        <p className="text-sm text-muted-foreground">A region with no areas can still be delivered to; checkout says the fee will be agreed with the customer.</p>
        {areas.items.map((z) => (
          <details key={z.id} className={card}>
            <summary className="cursor-pointer p-4"><span className="font-semibold">{z.name}, {z.region}</span>{!z.is_active && " (hidden)"}<span className="block text-sm text-muted-foreground">{z.fee_minor === null ? "Fee agreed with customer" : cedis(z.fee_minor)}{z.estimated_period && ` · ${z.estimated_period}`}</span></summary>
            <div className="p-4 pt-0"><ZoneForm key={z.updated_at} id={z.id} values={{ region: z.region, name: z.name, is_active: z.is_active, fee_minor: z.fee_minor === null ? "" : String(z.fee_minor / 100), estimated_period: z.estimated_period ?? "" }} /></div>
          </details>
        ))}
        <details className={card}>
          <summary className="cursor-pointer p-4 font-semibold">Add a delivery area</summary>
          <div className="p-4 pt-0"><ZoneForm key={zones.length} id={null} values={{ region: "Greater Accra", name: "", fee_minor: "", estimated_period: "", is_active: true }} /></div>
        </details>
        <Pager base="/admin/delivery" params={params} {...areas} />
      </section>
    </div>
  );
}
