import type { Metadata } from "next";
import { ContactButtons } from "@/components/storefront/contact-buttons";
import { getContact } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Contact" };

export default async function Contact() {
  const contact = await getContact();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 text-center">
      <h1 className="text-3xl font-bold text-heading">Contact Buyyst</h1>
      <p className="mt-3 mb-6 text-muted-foreground">Ask about a product, an order, delivery or pickup.</p>
      <ContactButtons />
      {contact.email && <p className="mt-6"><a href={`mailto:${contact.email}`} className="underline">{contact.email}</a></p>}
    </div>
  );
}
