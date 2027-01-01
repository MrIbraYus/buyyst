import { z } from "zod";
import { docId } from "@/lib/ids";
import { optionalPhone, phone } from "@/lib/phone";
import { ENUMS } from "@/lib/types";

const required = (label: string, max: number) => z.string().trim().min(1, `Enter ${label}`).max(max, `Keep it under ${max} characters`);
const optional = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`).nullable().transform((v) => v || null);

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  phone,
  whatsapp: optionalPhone,
  alt_phone: optionalPhone,
  preferred_pickup_id: z.union([docId, z.literal("").transform(() => null), z.null()]),
});

export const changeEmailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your current password"),
});

export const addressSchema = z.object({
  recipient_name: required("who will receive it", 120),
  region: z.enum(ENUMS.gh_region, "Choose a region"),
  city: required("the city or town", 80),
  street: required("the street or delivery address", 200),
  ghana_post_gps: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{2}-?\d{3,4}-?\d{4}$/, "Use the form AK-039-5028").nullable().transform((v) => v || null),
  landmark: optional(200),
  instructions: optional(500),
  is_default: z.boolean(),
});
