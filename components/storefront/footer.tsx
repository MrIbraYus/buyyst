import Image from "next/image";
import Link from "next/link";
import { getBusiness } from "@/features/catalogue/queries";
import { phoneLabel, whatsappLink } from "@/lib/format";

const COLUMNS = [
  { title: "Shop", links: [["All products", "/shop"], ["Categories", "/categories"], ["Available now", "/shop?availability=available"], ["Pre-order", "/shop?availability=preorder"]] },
  { title: "Help", links: [["Contact", "/contact"], ["FAQs", "/faq"], ["Delivery and pickup", "/info/delivery"], ["Pre-order policy", "/info/preorder-policy"], ["Returns and refunds", "/info/returns"]] },
  { title: "Buyyst", links: [["About", "/info/about"], ["Privacy", "/info/privacy"], ["Terms", "/info/terms"]] },
];

export async function Footer() {
  const contact = await getBusiness();
  return (
    <footer className="mt-20 bg-forest pb-24 text-lace md:pb-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Image src="/brand/logo-on-dark.png" alt="Buyyst" width={130} height={35} />
          <p className="mt-4 text-sm">Delivery and pickup across Ghana.</p>
          <p className="mt-3 text-sm">
            <a href={`tel:${contact.phone}`} className="block py-1 underline-offset-4 hover:underline">{phoneLabel(contact.phone)}</a>
            <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer" className="block py-1 underline-offset-4 hover:underline">Chat on WhatsApp</a>
          </p>
          {contact.hours && <p className="mt-3 text-sm whitespace-pre-line">{contact.hours}</p>}
          {contact.address && <p className="mt-3 text-sm">{contact.address}</p>}
          {contact.socials.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-x-4 text-sm">
              {contact.socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" className="py-1 underline underline-offset-4">{name}</a>)}
            </p>
          )}
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-display text-sm font-bold text-lime">{column.title}</h2>
            <ul className="mt-3 text-sm">
              {column.links.map(([label, href]) => <li key={href}><Link href={href} className="block py-1.5 underline-offset-4 hover:underline">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
