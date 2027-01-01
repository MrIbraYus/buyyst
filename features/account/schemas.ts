import { z } from "zod";
import { docId } from "@/lib/ids";
import { optionalPhone, phone } from "@/lib/phone";
import { ENUMS } from "@/lib/types";

const required = (label: string, max: number) => z.string().trim().min(1, `Enter ${label}`).max(max, `Keep it under ${max} characters`);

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
  /** Empty in a region that has no listed areas. */
  zone_id: z.union([docId, z.literal("").transform(() => null), z.null()]),
  /** The town, typed when the area is not listed. */
  city: z.string().trim().max(80, "Keep it under 80 characters"),
  /** May be left empty: the area is enough to price delivery, and we call before delivering. */
  street: z.string().trim().max(200, "Keep it under 200 characters"),
  is_default: z.boolean(),
});
