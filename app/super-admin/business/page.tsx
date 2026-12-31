import type { Metadata } from "next";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { PAGES, UNWRITTEN_PAGES } from "@/config/pages";
import { saveBusiness } from "@/features/business/actions";
import { BUSINESS, DRAFT_DELIVERY, DRAFT_PERIODS, type Business, type Delivery, type Periods } from "@/features/business/settings";
import { requirePermission } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Business and policies" };
const control = "min-h-11 min-w-0 rounded-control border bg-surface px-3 py-2 text-base font-normal";

function Input({ label, name, value, rows }: { label: string; name: string; value: string; rows?: number }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">{label}
      {rows ? <textarea name={name} rows={rows} defaultValue={value} className={control} /> : <input name={name} defaultValue={value} className={control} />}
    </label>
  );
}

export default async function BusinessSettings() {
  const { supabase } = await requirePermission("settings.manage", "/super-admin/business");
  const { data } = await supabase.from("platform_settings").select("key,value,is_public");
  const saved = new Map((data ?? []).map((r) => [r.key, r]));
  const business = { ...BUSINESS, ...(saved.get("business")?.value as Partial<Business> | undefined) };
  const delivery = { ...DRAFT_DELIVERY, ...(saved.get("delivery")?.value as Partial<Delivery> | undefined) };
  const periods = { ...DRAFT_PERIODS, ...(saved.get("policy")?.value as Partial<Periods> | undefined) };
  const pages = [...Object.entries(PAGES).map(([slug, p]) => [slug, p.title, p.text]), ...Object.entries(UNWRITTEN_PAGES).map(([slug, title]) => [slug, title, ""])];
  const approve = (name: string, key: string, label: string) => (
    <label className="flex items-start gap-2 text-sm font-semibold"><input type="checkbox" name={name} defaultChecked={saved.get(key)?.is_public ?? false} className="mt-1" />{label}</label>
  );
  return (
    <>
      <PageTitle title="Business and policies" />
      <ActionForm action={saveBusiness} submit="Save" className="grid max-w-2xl gap-4" warnUnsaved>
        <h2 className="text-lg font-bold">Business details</h2>
        <p className="text-sm text-muted-foreground">Public. An empty contact method is not shown.</p>
        <Input label="Business name" name="name" value={business.name} />
        <Input label="Registered legal name" name="legal_name" value={business.legal_name} />
        <Input label="Operating location" name="location" value={business.location} />
        <Input label="Support phone" name="phone" value={business.phone} />
        <Input label="WhatsApp number" name="whatsapp" value={business.whatsapp} />
        <Input label="Support email" name="email" value={business.email} />
        <Input label="Business hours" name="hours" value={business.hours} rows={3} />
        <h2 className="text-lg font-bold">Delivery estimates and pickup hours</h2>
        <p className="text-sm text-muted-foreground">Shown on the Delivery page only. Checkout charges come from Delivery fees in the Admin dashboard.</p>
        <Input label="Estimates: area | fee | time, one per line" name="estimates" value={delivery.estimates} rows={7} />
        <Input label="Pickup hours" name="pickup_hours" value={delivery.pickup_hours} rows={4} />
        {approve("publish_delivery", "delivery", "I approve these estimates and hours. Show them to customers.")}
        <h2 className="text-lg font-bold">Policy periods</h2>
        <Input label="Days to request a return" name="return_days" value={periods.return_days} />
        <Input label="Working days to start a refund" name="refund_days" value={periods.refund_days} />
        {approve("publish_periods", "policy", "I approve these periods. Show them on the Returns page.")}
        <h2 className="text-lg font-bold">Page wording</h2>
        <p className="text-sm text-muted-foreground">Start a section with ## and a bullet with -. Clear a box to return to the original wording.</p>
        {pages.map(([slug, title, original]) => (
          <details key={slug} className="rounded-card border p-3">
            <summary className="cursor-pointer text-sm font-semibold">{title}</summary>
            <textarea name={`page.${slug}`} rows={12} aria-label={`${title} wording`} defaultValue={String(saved.get(`page.${slug}`)?.value ?? original)} className={`${control} mt-2 w-full text-sm`} />
          </details>
        ))}
      </ActionForm>
    </>
  );
}
