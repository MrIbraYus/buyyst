import type { Metadata } from "next";
import { Check, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { PageHero, RelatedPages } from "@/components/storefront/info";
import { getContact } from "@/features/catalogue/queries";
import { BUSINESS } from "@/lib/business";
import { phoneLabel, whatsappLink } from "@/lib/format";

export const metadata: Metadata = { title: "Contact", description: "Call or WhatsApp Buyyst about a product, an order, delivery or pickup." };

const READY = ["Your order number", "The item name", "What you would like us to do", "Photos, if something is damaged"];

export default async function Contact() {
  const contact = await getContact();
  const ways = [
    { icon: MessageCircle, title: "WhatsApp", value: phoneLabel(contact.whatsapp), text: "Best for photos and product questions.", href: whatsappLink(contact.whatsapp), colour: "bg-lime" },
    { icon: Phone, title: "Call us", value: phoneLabel(contact.phone), text: "Orders, delivery and pickup.", href: `tel:${contact.phone}`, colour: "bg-ice" },
    ...(contact.email ? [{ icon: Mail, title: "Email", value: contact.email, text: "For anything that needs a written record.", href: `mailto:${contact.email}`, colour: "bg-tangerine" }] : []),
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 pt-4">
      <PageHero label="Talk to us" title="Contact Buyyst" intro="Ask about a product, an order, delivery, pickup or your personal information." />
      <ul className="mt-6 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
        {ways.map(({ icon: Icon, title, value, text, href, colour }) => (
          <li key={title}>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`block h-full rounded-card p-6 text-forest transition-transform ease-brand hover:-translate-y-0.5 ${colour}`}>
              <Icon aria-hidden className="size-8" />
              <h2 className="mt-4 text-sm font-bold tracking-wide uppercase">{title}</h2>
              <p className="mt-1 font-display text-2xl font-bold break-words">{value}</p>
              <p className="mt-2 text-sm">{text}</p>
            </a>
          </li>
        ))}
      </ul>
      <section className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-card border bg-surface p-6">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-heading"><MapPin aria-hidden className="size-5" />Business address</h2>
          <address className="mt-2 text-sm not-italic">{BUSINESS.legalName}<br />{BUSINESS.address}</address>
        </div>
        <a href={BUSINESS.mapUrl} target="_blank" rel="noreferrer" className="py-2 text-sm font-semibold underline underline-offset-4">View on Google Maps</a>
      </section>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <section className="rounded-card border bg-surface p-6">
          <h2 className="text-lg font-bold text-heading">Have this ready</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {READY.map((item) => <li key={item} className="flex gap-2"><Check aria-hidden className="size-5 shrink-0 text-heading" />{item}</li>)}
          </ul>
        </section>
        <section className="rounded-card border bg-surface p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-heading"><ShieldCheck aria-hidden className="size-5" />Stay safe</h2>
          <p className="mt-3 text-sm">We never need your Mobile Money PIN, password, card security code or one-time password. Do not send them to anyone.</p>
          <p className="mt-3 text-sm">If money left your account but your order still says pending, do not pay again. Contact us with the order number and payment reference.</p>
        </section>
      </div>
      <RelatedPages title="You may find your answer here" slugs={["delivery", "returns", "preorder-policy"]} />
    </div>
  );
}
