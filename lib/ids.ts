import { z } from "zod";

export const docId = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/, "Invalid id");

/** A variant's id carries its product's id, so a cart line leads straight to the product. */
export const productIdOf = (variantId: string) => variantId.split("_")[0];
