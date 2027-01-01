import { z } from "zod";
import { docId } from "@/lib/ids";

export const cartSchema = z.array(z.object({ variantId: docId, quantity: z.number().int().min(1).max(99) })).max(50);
export type CartItem = z.infer<typeof cartSchema>[number];
