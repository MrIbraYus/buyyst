import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PICKUP_FIELDS, PickupCard, type Pickup } from "@/components/storefront/pickup-card";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/field";
import { openTicket } from "@/features/account/actions";
import { PageHeader } from "@/features/business/page";
import { getBusiness } from "@/features/business/settings";
import { serverClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Contact Us", description: "Contact Buyyst by phone or WhatsApp, or send us a message.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const business = await getBusiness();
  const supabase = await serverClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const pickups = supabase ? (await supabase.from("pickup_locations").select(PICKUP_FIELDS).eq("is_active", true).order("name")).data ?? [] : [];
  const methods = [
    business.phone && { href: `tel:${business.phone}`, label: "Call us", value: business.phone, icon: Phone },
    business.whatsapp && { href: `https://wa.me/${business.whatsapp.replace(/\D/g, "")}`, label: "WhatsApp", value: business.whatsapp, icon: MessageCircle },
    business.email && { href: `mailto:${business.email}`, label: "Email", value: business.email, icon: Mail },
  ].filter((m) => !!m);
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-4">
      <PageHeader title="Contact Us" intro={[business.legal_name || business.name, business.location].filter(Boolean).join(" · ")} icon={MessageCircle} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {methods.map((m) => (
          <li key={m.label}>
            <a href={m.href} className="flex min-h-16 items-center gap-3 rounded-card border bg-surface p-4 hover:bg-muted">
              <m.icon aria-hidden className="size-6 shrink-0" /><span className="min-w-0"><strong className="block">{m.label}</strong><span className="text-sm break-all">{m.value}</span></span>
            </a>
          </li>
        ))}
      </ul>
      {business.hours && <section className="rounded-card border bg-surface p-4"><h2 className="font-bold">Business hours</h2><p className="text-sm whitespace-pre-line">{business.hours}</p></section>}
      {pickups.length > 0 && (
        <section className="grid gap-2 rounded-card border bg-surface p-4">
          <h2 className="font-bold">Pickup locations</h2>
          {(pickups as unknown as Pickup[]).map((p) => <PickupCard key={p.id} place={p} />)}
        </section>
      )}
      <section className="grid gap-3 rounded-card border bg-surface p-4 sm:p-6">
        <h2 className="text-lg font-bold">Send a message</h2>
        {user ? (
          <ActionForm action={openTicket} submit="Send">
            <Field label="Subject" name="subject" required maxLength={150} />
            <label className="grid gap-1.5 text-sm font-semibold">Message<textarea name="body" required rows={4} maxLength={5000} className="rounded-control border bg-surface p-3 text-base font-normal" /></label>
          </ActionForm>
        ) : <p className="text-sm"><Link href="/login?next=%2Fcontact" className="font-semibold underline">Sign in</Link> to send us a message and keep track of the reply.</p>}
      </section>
      <p className="flex flex-wrap gap-4 text-sm font-semibold"><Link href="/faq" className="underline">Frequently asked questions</Link><Link href="/account/orders" className="underline">Help with an order</Link></p>
    </article>
  );
}
