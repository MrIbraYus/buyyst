import Image from "next/image";
import Link from "next/link";
import { Banknote, Clock3, MessageCircle, Truck } from "lucide-react";
import { getBusiness } from "@/features/catalogue/queries";
import { phoneLabel, whatsappLink } from "@/lib/format";

const COLUMNS = [
  { title: "Shop", links: [["All products", "/shop"], ["Categories", "/categories"], ["Available now", "/shop?availability=available"], ["Pre-order", "/shop?availability=preorder"]] },
  { title: "Help", links: [["Contact", "/contact"], ["FAQs", "/faq"], ["Delivery and pickup", "/info/delivery"], ["Pre-order policy", "/info/preorder-policy"], ["Returns and refunds", "/info/returns"]] },
  { title: "Buyyst", links: [["About", "/info/about"], ["Privacy", "/info/privacy"], ["Terms", "/info/terms"]] },
];

const BADGES = [[Truck, "Delivery across Ghana"], [Clock3, "Pre-order available"], [Banknote, "Prices in cedis"]] as const;

export async function Footer() {
  const contact = await getBusiness();
  return (
    <footer className="relative mt-16 bg-forest pb-24 text-lace md:mt-24 md:pb-8">
      {/* The curved top edge, drawn just above the footer so the page flows into it. */}
      <svg aria-hidden viewBox="0 0 1440 64" preserveAspectRatio="none" className="absolute inset-x-0 bottom-full -mb-px h-8 w-full md:h-16">
        <path d="M0 64V40C240 4 480 0 720 22s480 36 720-6v48Z" className="fill-forest" />
        <path d="M0 40C240 4 480 0 720 22s480 36 720-6" fill="none" vectorEffect="non-scaling-stroke" strokeWidth="3" className="stroke-lime" />
      </svg>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image src="/brand/mark-on-dark.png" alt="" width={400} height={475} className="absolute -right-12 bottom-6 w-56 opacity-[0.07] md:w-80" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-6">
        <div className="flex flex-col gap-4 rounded-card border border-lace/15 bg-lace/5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <h2 className="font-display text-lg font-bold">Need help choosing?</h2>
            <p className="mt-1 text-sm">Ask us about a product or an order.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-lime px-6 font-semibold text-forest">
              <MessageCircle aria-hidden className="size-5" /> Chat on WhatsApp
            </a>
            <a href={`tel:${contact.phone}`} className="py-2 text-center font-semibold underline-offset-4 hover:underline">{phoneLabel(contact.phone)}</a>
            {contact.email && <a href={`mailto:${contact.email}`} className="py-2 text-center font-semibold break-all underline-offset-4 hover:underline">{contact.email}</a>}
          </div>
        </div>
        <ul className="mt-6 grid grid-cols-3 gap-2 text-center">
          {BADGES.map(([Icon, label]) => (
            <li key={label} className="flex flex-col items-center gap-2 text-xs font-semibold md:flex-row md:justify-center md:text-sm">
              <span className="grid size-11 place-items-center rounded-full border border-lime/40 text-lime"><Icon aria-hidden className="size-5" /></span>
              {label}
            </li>
          ))}
        </ul>
      </div>
      {/* Phones have the bottom bar for getting about, so their footer is only contact details and the small print. */}
      <div className="relative mx-auto flex max-w-6xl flex-wrap gap-x-5 py-8 pr-16 pl-4 md:px-4 md:grid md:grid-cols-4 md:gap-8 md:py-12">
        <div className="mb-4 w-full md:mb-0 md:w-auto">
          <Image src="/brand/logo-on-dark.png" alt="Buyyst" width={130} height={35} />
          <p className="mt-4 text-sm">Delivery and pickup across Ghana.</p>
          {contact.hours && <p className="mt-3 text-sm whitespace-pre-line max-md:hidden">{contact.hours}</p>}
          {contact.address && <p className="mt-3 text-sm max-md:hidden">{contact.address}</p>}
          {contact.socials.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-x-4 text-sm">
              {contact.socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" className="py-1 underline underline-offset-4">{name}</a>)}
            </p>
          )}
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className={column.title === "Shop" ? "max-md:hidden" : "max-md:contents"}>
            <h2 className="font-display text-sm font-bold text-lime max-md:hidden">{column.title}</h2>
            <ul className="text-sm max-md:contents md:mt-3">
              {column.links.map(([label, href]) => <li key={href}><Link href={href} className="block py-1.5 underline-offset-4 hover:underline">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
