"use client";
import Link from "next/link";
import { useState } from "react";
import { DELIVERY_REASON, isOtherArea, quoteDelivery, usualFee, type DeliveryLine, type DeliveryRates } from "@/lib/delivery";
import { cedis } from "@/lib/format";

type Area = { id: string; name: string; region: string; fee_minor: number | null; free_zone?: string | null; estimated_period: string | null };

/** What delivering this one product would cost. It appears only once there are areas to choose from. */
export function DeliveryEstimator({ areas, rates, line }: { areas: Area[]; rates: DeliveryRates; line: DeliveryLine }) {
  const [region, setRegion] = useState("");
  const [areaId, setAreaId] = useState("");
  const [name, setName] = useState("");
  const inRegion = areas.filter((a) => a.region === region);
  const area = inRegion.find((a) => a.id === areaId);
  const unnamed = !!area && isOtherArea(area.name) && name.trim().length < 2;
  const quote = area && !unnamed && quoteDelivery("delivery", area, [line]);
  const usual = quote && quote.fee === null ? usualFee(region, rates, quote.minimum) : null;
  const box = "h-12 w-full rounded-control border border-input bg-surface px-3 text-base font-normal";

  if (!areas.length) return null;
  return (
    <div className="mt-4 rounded-card border bg-surface p-4">
      <h3 className="text-sm font-bold">Check delivery to your area</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-xs font-semibold">Region
          <select value={region} onChange={(e) => { setRegion(e.target.value); setAreaId(""); }} className={box}>
            <option value="">Choose</option>
            {[...new Set(areas.map((a) => a.region))].map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold">Area
          <select value={areaId} onChange={(e) => setAreaId(e.target.value)} disabled={!region} className={box}>
            <option value="">Choose</option>
            {inRegion.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
      </div>
      {area && isOtherArea(area.name) && (
        <label className="mt-2 grid gap-1 text-xs font-semibold">Name of your area
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="Town or neighbourhood" className={box} />
        </label>
      )}
      <p role="status" className="mt-2 text-sm">
        {unnamed && <span className="text-muted-foreground">Enter the name of your area to see the fee.</span>}
        {quote && (
          <>
            <strong>{quote.fee === null ? (usual ? `Delivery usually ${cedis(usual[0])} to ${cedis(usual[1])}` : "Delivery fee to be agreed") : quote.fee === 0 ? "Free delivery" : `Delivery ${cedis(quote.fee)}`}</strong>
            <span className="block text-muted-foreground">{DELIVERY_REASON[quote.reason]}{area?.estimated_period && ` ${area.estimated_period}.`}</span>
          </>
        )}
      </p>
      <Link href="/info/delivery" className="inline-block py-1 text-sm font-semibold underline">Where we deliver and what it costs</Link>
    </div>
  );
}
