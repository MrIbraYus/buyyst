import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Truck } from "lucide-react";
import { BusinessForm } from "@/features/business/forms";
import { PageHeader, Panel } from "@/features/admin/list";
import { INFO_PAGES } from "@/features/content/pages";
import { requirePermission } from "@/lib/auth";
import { DEFAULT_SETTINGS, type BusinessSettings } from "@/lib/business";
import { paystackKey } from "@/lib/paystack";

export const metadata: Metadata = { title: "Business settings" };

const row = "flex items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:bg-muted";

export default async function Business() {
  const { db } = await requirePermission("business.manage", "/admin/business");
  const [saved, places, areas] = await Promise.all([
    db.collection("settings").doc("business").get(),
    db.collection("pickup_locations").where("is_active", "==", true).get(),
    db.collection("delivery_zones").where("is_active", "==", true).get(),
  ]);
  const values = { ...DEFAULT_SETTINGS, ...(saved.data() as Partial<BusinessSettings> | undefined) };
  const key = paystackKey();
  // Reminders are for staff only; customers simply do not see what is missing.
  const todo = [
    !values.email && "No business email yet.",
    (!values.legal_name || !values.registration_number) && "Registration details are not entered.",
    !areas.size && "No delivery area is shown, so delivery fees are agreed by phone.",
    !places.size && "No pickup point is shown, so pickup is not offered.",
    !key && "No payment key on the server, so online payment is closed.",
    key?.startsWith("sk_test_") && "Payments are in test mode: no real money is taken.",
    !values.online_payments && "Online payments are switched off.",
  ].filter((t): t is string => !!t);
  return (
    <div className="space-y-6">
      <PageHeader title="Business settings" description="What the shop says about the business. Empty details stay hidden from customers." />
      {todo.length > 0 && (
        <Panel title="Still to set up">
          <ul className="list-disc space-y-1 py-3 pr-4 pl-9 text-sm">{todo.map((t) => <li key={t}>{t}</li>)}</ul>
        </Panel>
      )}
      <Panel title="Delivery, pickup and policies">
        <ul className="divide-y">
          <li><Link href="/admin/delivery" className={row}><span className="flex items-center gap-2"><Truck aria-hidden className="size-5" />Delivery areas and pickup points</span><ChevronRight aria-hidden className="size-4" /></Link></li>
          {Object.entries(INFO_PAGES).map(([slug, page]) => (
            <li key={slug}><Link href={`/admin/business/policies/${slug}`} className={row}>{page.title}<ChevronRight aria-hidden className="size-4" /></Link></li>
          ))}
        </ul>
      </Panel>
      <div className="rounded-card border bg-surface p-4"><BusinessForm key={JSON.stringify(values)} values={values} /></div>
    </div>
  );
}
