import { z } from "zod";
import { normalisePhone } from "@/lib/utilities/phone";

export const REGIONS = ["Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East", "Northern", "Oti", "Savannah",
  "Upper East", "Upper West", "Volta", "Western", "Western North"] as const;

const phone = (required: boolean) => z.string().trim().default("").transform((v, ctx) => {
  if (!v && !required) return "";
  const normal = normalisePhone(v);
  if (!normal) ctx.addIssue({ code: "custom", message: "needs to be a phone number such as 024 123 4567" });
  return normal ?? "";
});
const need = (max = 100) => z.string().trim().min(2, "is required").max(max);
const optional = (max = 200) => z.string().trim().max(max).default("");

export const checkoutSchema = z.object({
  full_name: need(), phone: phone(true), alt_phone: phone(false), whatsapp: phone(false),
  region: z.enum(REGIONS, { error: "is required" }), city: need(), area: need(),
  street: optional(), ghana_post_gps: optional(30), landmark: optional(), instructions: optional(500),
  method: z.enum(["delivery", "pickup"]), zone_id: z.union([z.uuid(), z.literal("")]).default(""), pickup_id: z.union([z.uuid(), z.literal("")]).default(""),
  confirm: z.literal("on", { error: "must be ticked" }),
}).superRefine((v, ctx) => {
  if (v.method === "delivery" && v.street.length < 2) ctx.addIssue({ code: "custom", path: ["street"], message: "is required for delivery" });
  if (v.method === "delivery" && !v.zone_id) ctx.addIssue({ code: "custom", path: ["delivery area"], message: "must be chosen" });
  if (v.method === "pickup" && !v.pickup_id) ctx.addIssue({ code: "custom", path: ["pickup point"], message: "must be chosen" });
});

export const itemsSchema = z.array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(99) })).min(1).max(50);
