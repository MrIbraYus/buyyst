import { z } from "zod";
import { phone } from "@/lib/phone";

const email = z.union([z.literal(""), z.email("Enter a valid email address")]);
const optional = (max: number) => z.string().trim().max(max, "That is too long");
const link = optional(300).refine((v) => !v || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "Enter a full address starting with https://");

export const businessSchema = z.object({
  phone, whatsapp: phone,
  email, enquiries_email: email, orders_email: email, returns_email: email,
  website: link, address: optional(200), map_url: link,
  hours: optional(300), response_target: optional(200), coverage: optional(500),
  legal_name: optional(160), registration_number: optional(60), registration_place: optional(120), tax_number: optional(60), digital_address: optional(40),
  show_registration: z.boolean(),
  facebook: link, instagram: link, tiktok: link, x: link,
  online_payments: z.boolean(),
});

export const policySchema = z.object({
  intro: z.string().trim().min(1, "Enter the introduction").max(400, "That is too long"),
  facts: optional(600),
  steps: optional(1200),
  body: z.string().trim().min(1, "Enter the wording").max(12000, "That is too long"),
});
