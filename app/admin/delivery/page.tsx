import type { Metadata } from "next";
import { MapPin, Truck } from "lucide-react";
import Form from "next/form";
import { PickupForm, RatesForm, ZoneForm } from "@/features/admin/forms";
import { showPlaces } from "@/features/admin/actions";
import { Filters, PageHeader, Pager } from "@/features/admin/list";
import { filterZones, paginate } from "@/features/admin/queries";
import { readPlaces } from "@/features/catalogue/queries";
import { readMark, savedCopy } from "@/lib/catalogue-cache";
import { requirePermission } from "@/lib/auth";
import { cedis, phoneLabel } from "@/lib/format";

import { DELIVERY_REASON, DELIVERY_TYPES, quoteDelivery, type DeliveryType } from "@/lib/delivery";
import { ENUMS, type Pickup, type Zone } from "@/lib/types";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Delivery and pickup" };

/** One form with a button each way, so a long list need not be opened row by row. */
function ShowHide({ kind, filters, count, shown, noun }: { kind: "areas" | "points"; filters: Record<string, string>; count: number; shown: number; noun: string }) {
  return (
    <form action={showPlaces.bind(null, kind, filters)} className="flex flex-wrap items-center gap-2">
      <span className="mr-auto text-sm text-muted-foreground">{shown} of {count} {noun} shown to customers</span>
      <Button type="submit" name="shown" value="yes" variant="outline" disabled={!count || shown === count}>Show all {count}</Button>
      <Button type="submit" name="shown" value="no" variant="outline" disabled={!shown}>Hide all {count}</Button>
    </form>
  );
}

export default async function Delivery({ searchParams }: PageProps<"/admin/delivery">) {
  const params = await searchParams;
  const { db } = await requirePermission("settings.manage", "/admin/delivery");
  const [zoneList, pickupList, rates] = await savedCopy(db, "fulfilment", await readMark(db), () => readPlaces(db));
  const zoneRows = zoneList as (Zone & { updated_at: string })[], pickupRows = pickupList as (Pickup & { updated_at: string })[];
  const cedisText = (v?: number | null) => (v ? String(v / 100) : "");
  const pickups = pickupRows.sort((a, b) => a.name.localeCompare(b.name));
  const filters = Object.fromEntries((["q", "region", "shown"] as const).flatMap((k) => (typeof params[k] === "string" ? [[k, params[k] as string]] : [])));
  const zones = filterZones(zoneRows, filters);
  const card = "rounded-card border bg-surface";
  const points = paginate(pickups, params.points), areas = paginate(zones, params.page);
  const heading = "flex items-center gap-2 text-lg font-bold text-heading";
  const text = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const testArea = zoneRows.find((z) => z.id === text("area"));
  const testType = (Object.hasOwn(DELIVERY_TYPES, text("type")) ? text("type") : "standard") as DeliveryType;
  const test = testArea && quoteDelivery("delivery", testArea, [{ type: testType, minimum: Math.round(Number(text("minimum")) * 100) || null }]);
  const field = "h-11 rounded-control border border-input bg-surface px-3 text-base";
  // The key resets a form after it saves.
  return (
    <div className="space-y-8">
      <PageHeader title="Delivery and pickup" description="Pickup points and delivery areas and fees." />
      <section className="space-y-3">
        <h2 className={heading}><MapPin aria-hidden className="size-5" />Pickup points</h2>
        {pickups.length > 0 && <ShowHide kind="points" filters={{}} count={pickups.length} shown={pickups.filter((p) => p.is_active).length} noun="pickup points" />}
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
        <details className={card}>
          <summary className="cursor-pointer p-4 font-semibold">Usual fees for areas without a fixed fee</summary>
          <div className="p-4 pt-0">
            <p className="mb-3 text-sm text-muted-foreground">Customers see this range as a guide. It is not charged: agree the exact fee and record it on the order.</p>
            <RatesForm key={JSON.stringify(rates)} values={{ ashanti_from_minor: cedisText(rates.ashanti_from_minor), ashanti_to_minor: cedisText(rates.ashanti_to_minor), other_from_minor: cedisText(rates.other_from_minor), other_to_minor: cedisText(rates.other_to_minor) }} />
          </div>
        </details>
        <details className={card} open={!!testArea}>
          <summary className="cursor-pointer p-4 font-semibold">Test a delivery fee</summary>
          <Form action="/admin/delivery" scroll={false} className="flex flex-wrap items-end gap-2 p-4 pt-0">
            <label className="grid gap-1 text-sm font-semibold">Area
              <select name="area" defaultValue={text("area")} required className={`${field} max-w-full`}>
                <option value="">Choose an area</option>
                {filterZones(zoneRows, {}).map((z) => <option key={z.id} value={z.id}>{z.region}: {z.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">Product delivery
              <select name="type" defaultValue={testType} className={field}>{Object.entries(DELIVERY_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">Custom minimum GH₵<input name="minimum" type="number" min="0" step="0.01" defaultValue={text("minimum")} className={`${field} w-36`} /></label>
            <Button type="submit">Work it out</Button>
            {test && <p role="status" className="w-full font-semibold">{test.fee === null ? "Fee to be agreed" : cedis(test.fee)}. <span className="font-normal text-muted-foreground">{DELIVERY_REASON[test.reason]}</span></p>}
          </Form>
        </details>
        <Filters params={params} search="Search area name" selects={[
          { name: "region", label: "All regions", options: ENUMS.gh_region.map((r) => [r, r]) },
          { name: "shown", label: "Shown and hidden", options: [["yes", "Shown"], ["no", "Hidden"]] },
        ]} />
        {zones.length > 0 ? <ShowHide kind="areas" filters={filters} count={zones.length} shown={zones.filter((z) => z.is_active).length} noun="matching areas" />
          : <p className="text-sm text-muted-foreground">No delivery areas match.</p>}
        {areas.items.map((z) => (
          <details key={z.id} className={card}>
            <summary className="grid cursor-pointer gap-1 p-4 md:grid-cols-[2fr_1fr_1fr_2fr_auto] md:items-center md:gap-3">
              <span className="font-semibold">{z.name}, {z.region}</span>
              <span className="text-sm">{z.fee_minor === null ? "Fee agreed with customer" : cedis(z.fee_minor)}</span>
              <span className="text-sm">{z.free_zone ? "Free zone" : "Paid only"}</span>
              <span className="text-sm text-muted-foreground">{z.estimated_period}</span>
              <span className="text-sm font-semibold">{z.is_active ? "Shown" : "Hidden"}</span>
            </summary>
            <div className="p-4 pt-0"><ZoneForm key={z.updated_at} id={z.id} values={{ region: z.region, name: z.name, is_active: z.is_active, free_zone: !!z.free_zone, fee_minor: z.fee_minor === null ? "" : String(z.fee_minor / 100), estimated_period: z.estimated_period ?? "" }} /></div>
          </details>
        ))}
        <details className={card}>
          <summary className="cursor-pointer p-4 font-semibold">Add a delivery area</summary>
          <div className="p-4 pt-0"><ZoneForm key={zoneRows.length} id={null} values={{ region: "Greater Accra", free_zone: false, name: "", fee_minor: "", estimated_period: "", is_active: true }} /></div>
        </details>
        <Pager base="/admin/delivery" params={params} {...areas} />
      </section>
    </div>
  );
}
