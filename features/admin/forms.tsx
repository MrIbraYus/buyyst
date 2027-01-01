"use client";
import type { z } from "zod";
import { Form, type Field } from "@/components/form";
import { ENUMS } from "@/lib/types";
import { saveContact, saveFaq, savePickup, saveProduct, saveZone } from "./actions";
import { contactSchema, faqSchema, pickupSchema, productSchema, zoneSchema } from "./schemas";

type Pickup = z.input<typeof pickupSchema>;
type Zone = z.input<typeof zoneSchema>;
type Contact = z.input<typeof contactSchema>;
type FaqValues = z.input<typeof faqSchema>;
export type ProductValues = z.input<typeof productSchema>;

const pickupFields: Field<Pickup>[] = [
  { name: "name", label: "Name" }, { name: "address", label: "Address" }, { name: "opening_hours", label: "Opening hours" },
  { name: "contact_phone", label: "Contact number", type: "tel" }, { name: "instructions", label: "Pickup instructions", type: "textarea", optional: true },
  { name: "is_active", label: "Show to customers", type: "checkbox" },
];
const zoneFields: Field<Zone>[] = [
  { name: "region", label: "Region", type: "select", options: ENUMS.gh_region.map((r) => ({ value: r, label: r })) },
  { name: "name", label: "Area name" },
  { name: "fee_minor", label: "Delivery fee in cedis", optional: true, hint: "Leave empty if the fee is agreed with each customer." },
  { name: "estimated_period", label: "Estimated delivery period", optional: true },
  { name: "is_active", label: "Show to customers", type: "checkbox" },
];
const contactFields: Field<Contact>[] = [
  { name: "phone", label: "Phone number", type: "tel" }, { name: "whatsapp", label: "WhatsApp number", type: "tel" },
  { name: "email", label: "Email address", type: "email", optional: true },
  { name: "coverage", label: "Delivery coverage and instructions", type: "textarea", optional: true },
];

export function PickupForm({ id, values }: { id: string | null; values: Pickup }) {
  return <Form schema={pickupSchema} fields={pickupFields} defaults={values} submit="Save pickup point" action={(v) => savePickup(id, v)} />;
}
export function ZoneForm({ id, values }: { id: string | null; values: Zone }) {
  return <Form schema={zoneSchema} fields={zoneFields} defaults={values} submit="Save delivery area" action={(v) => saveZone(id, v)} />;
}
const faqFields: Field<FaqValues>[] = [
  { name: "topic", label: "Topic", hint: "Questions with the same topic are listed together." },
  { name: "question", label: "Question" }, { name: "answer", label: "Answer", type: "textarea" },
  { name: "position", label: "Order", hint: "Lower numbers come first, across all topics." },
  { name: "is_published", label: "Show to customers", type: "checkbox" },
];
export function FaqForm({ id, values }: { id: string | null; values: FaqValues }) {
  return <Form schema={faqSchema} fields={faqFields} defaults={values} submit="Save question" action={(v) => saveFaq(id, v)} />;
}
export function ContactForm({ values }: { values: Contact }) {
  return <Form schema={contactSchema} fields={contactFields} defaults={values} submit="Save contact details" action={saveContact} />;
}

export function ProductForm({ id, values, categories }: { id: string; values: ProductValues; categories: { id: string; name: string }[] }) {
  const fields: Field<ProductValues>[] = [
    { name: "name", label: "Product name" },
    { name: "slug", label: "Web address", optional: true, hint: "Leave empty to make it from the name." },
    { name: "category_id", label: "Category", type: "select", options: [{ value: "", label: "Choose a category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))] },
    { name: "price_minor", label: "Price in cedis" },
    { name: "sale_price_minor", label: "Sale price in cedis", optional: true },
    { name: "availability", label: "Availability", type: "select", options: ENUMS.availability.map((a) => ({ value: a, label: { available: "Available now", preorder: "Pre-order", out_of_stock: "Out of stock" }[a] })) },
    { name: "ready_from", label: "Pre-order expected from", type: "date", optional: true },
    { name: "ready_to", label: "Pre-order expected to", type: "date", optional: true },
    { name: "short_description", label: "Short description", type: "textarea", optional: true },
    { name: "description", label: "Full description", type: "textarea", optional: true },
    { name: "is_featured", label: "Feature on the homepage", type: "checkbox" },
    { name: "status", label: "Visibility", type: "select", options: [{ value: "draft", label: "Draft (hidden)" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
  ];
  return <Form schema={productSchema} fields={fields} defaults={values} submit="Save product" action={(v) => saveProduct(id, v)} />;
}
