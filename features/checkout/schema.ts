import { z } from "zod";
import { cartSchema } from "@/features/cart/schema";
import { docId } from "@/lib/ids";

export const checkoutSchema = z.object({
  checkout_id: z.uuid(),
  items: cartSchema.min(1),
  method: z.enum(["delivery", "pickup"]),
  address_id: docId.nullable(),
  zone_id: docId.nullable(),
  area_name: z.string().trim().max(80).nullable().optional(),
  pickup_id: docId.nullable(),
  expected_total: z.number().int().nonnegative().optional(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
