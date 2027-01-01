"use client";
import type { z } from "zod";
import { Form, type Field } from "@/components/form";
import { saveBusiness, savePolicy } from "./actions";
import { businessSchema, policySchema } from "./schema";

export type BusinessValues = z.input<typeof businessSchema>;
type PolicyValues = z.input<typeof policySchema>;

const businessFields: Field<BusinessValues>[] = [
  { name: "phone", label: "Phone number", type: "tel", group: "Contact" },
  { name: "whatsapp", label: "WhatsApp number", type: "tel" },
  { name: "email", label: "Customer support email", type: "email", optional: true },
  { name: "enquiries_email", label: "General enquiries email", type: "email", optional: true },
  { name: "orders_email", label: "Orders email", type: "email", optional: true },
  { name: "returns_email", label: "Returns email", type: "email", optional: true },
  { name: "website", label: "Website", optional: true },
  { name: "address", label: "Business address", optional: true },
  { name: "map_url", label: "Map link", optional: true },
  { name: "hours", label: "Business hours", type: "textarea", optional: true, hint: "One line for each set of days." },
  { name: "response_target", label: "Reply promise", optional: true },
  { name: "coverage", label: "Delivery coverage and instructions", type: "textarea", optional: true },
  { name: "legal_name", label: "Registered name", optional: true, group: "Registration and legal" },
  { name: "registration_number", label: "Registration number", optional: true },
  { name: "registration_place", label: "Place of registration", optional: true },
  { name: "tax_number", label: "Tax identification number", optional: true },
  { name: "digital_address", label: "GhanaPost GPS address", optional: true },
  { name: "show_registration", label: "Show registration details to customers", type: "checkbox" },
  { name: "facebook", label: "Facebook page", optional: true, group: "Social media" },
  { name: "instagram", label: "Instagram page", optional: true },
  { name: "tiktok", label: "TikTok page", optional: true },
  { name: "x", label: "X page", optional: true },
  { name: "online_payments", label: "Accept online payments", type: "checkbox", group: "Payments" },
];

const policyFields: Field<PolicyValues>[] = [
  { name: "intro", label: "Introduction", type: "textarea" },
  { name: "facts", label: "Key figures", type: "textarea", optional: true, hint: "Up to four, one per line: 14 days | to cancel after you receive an item" },
  { name: "steps", label: "Steps", type: "textarea", optional: true, hint: "Up to four, one per line: Contact us | Send your order number" },
  { name: "body", label: "Wording", type: "textarea", rows: 18, hint: "Start a section with ## and a list point with - and a space." },
];

export function BusinessForm({ values }: { values: BusinessValues }) {
  return <Form schema={businessSchema} fields={businessFields} defaults={values} submit="Save business settings" action={saveBusiness} />;
}
export function PolicyForm({ slug, values }: { slug: string; values: PolicyValues }) {
  return <Form schema={policySchema} fields={policyFields} defaults={values} submit="Save page" action={(v) => savePolicy(slug, v)} />;
}
