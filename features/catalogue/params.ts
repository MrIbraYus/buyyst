import { z } from "zod";

export const SORTS = { newest: "Newest", price_low: "Price: low to high", price_high: "Price: high to low", name: "Name" } as const;

const text = z.string().trim().max(80).optional().catch(undefined);
const price = z.coerce.number().positive().max(1_000_000).optional().catch(undefined);

/** The shop's address-bar filters. Anything unreadable is ignored rather than shown as an error. */
export const shopParams = z.object({
  q: text,
  category: text,
  availability: z.enum(["available", "preorder"]).optional().catch(undefined),
  offers: z.literal("1").optional().catch(undefined),
  featured: z.literal("1").optional().catch(undefined),
  min: price,
  max: price,
  sort: z.enum(["newest", "price_low", "price_high", "name"]).catch("newest"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});
export type ShopParams = z.infer<typeof shopParams>;
