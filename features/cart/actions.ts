"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { priceOf } from "@/features/catalogue/product";
import { releaseExpired } from "@/features/orders/service";
import { getSession, requireUser } from "@/lib/auth";
import { row } from "@/lib/db";
import type { DeliveryLine } from "@/lib/delivery";
import { firebase } from "@/lib/firebase";
import { docId, productIdOf } from "@/lib/ids";
import { safeNext } from "@/lib/redirect";
import type { Product } from "@/lib/types";
import { mergeItems } from "./items";
import { wishlist } from "./queries";
import { cartSchema, type CartItem } from "./schema";

export type CartLine = {
  variantId: string; productId: string; name: string; slug: string; option: string; image: string | null;
  price: number; quantity: number; preorder: boolean; ready: [string | null, string | null]; problem: string | null;
  delivery: DeliveryLine;
};

/** Current names, prices and availability for a cart. Nothing the browser says about a price is used. */
export async function quoteCart(items: CartItem[]): Promise<CartLine[]> {
  const parsed = cartSchema.safeParse(items);
  const fb = firebase();
  if (!parsed.success || !fb || !parsed.data.length) return [];
  await releaseExpired(fb.db);
  const ids = [...new Set(parsed.data.map((i) => productIdOf(i.variantId)))];
  const products = await Promise.all(ids.map((id) => row<Product>(fb.db, "products", id)));
  return parsed.data.map(({ variantId, quantity }) => {
    const p = products.find((x) => x?.id === productIdOf(variantId));
    const v = p?.product_variants.find((x) => x.id === variantId);
    if (!p || !v || p.status !== "published") {
      return { variantId, productId: "", name: "Unavailable product", slug: "", option: "", image: null, price: 0, quantity, preorder: false, ready: [null, null], problem: "No longer available. Remove it to continue.", delivery: {} };
    }
    const stock = v.stock_on_hand - v.stock_reserved;
    const problem = !v.is_active || p.availability === "out_of_stock" || (p.availability === "available" && stock < 1) ? "Out of stock. Remove it to continue."
      : p.availability === "available" && stock < quantity ? `Only ${stock} left. Lower the quantity.` : null;
    return {
      variantId, productId: p.id, name: p.name, slug: p.slug, option: Object.values(v.options).join(" · "),
      image: [...p.product_images].sort((a, b) => a.position - b.position)[0]?.url ?? null,
      price: priceOf(p, v).now, quantity, preorder: p.availability === "preorder", ready: [p.ready_from, p.ready_to], problem,
      delivery: { type: p.delivery_type, minimum: p.delivery_min_minor },
    };
  });
}

async function savedCart() {
  const session = await getSession();
  if (!session || session.profile.status !== "active") return null;
  return session.db.collection("carts").doc(session.user.id);
}

/** Replaces the saved cart. Does nothing for guests. */
export async function saveCart(items: CartItem[]) {
  const parsed = cartSchema.safeParse(items);
  const cart = parsed.success ? await savedCart() : null;
  if (cart && parsed.success) await cart.set({ items: parsed.data });
}

/** Run after signing in: folds in the guest cart and returns the saved one. */
export async function syncCart(guest: CartItem[]): Promise<CartItem[] | null> {
  const parsed = cartSchema.safeParse(guest);
  const cart = await savedCart();
  if (!cart || !parsed.success) return null;
  const saved: CartItem[] = (await cart.get()).data()?.items ?? [];
  if (!parsed.data.length) return saved;
  const merged = mergeItems(saved, parsed.data);
  await cart.set({ items: merged });
  return merged;
}

export async function toggleWishlist(form: FormData) {
  const back = safeNext(form.get("back"), "/wishlist");
  const { db, user } = await requireUser(back);
  const productId = docId.parse(form.get("product_id"));
  const saved = await wishlist(db, user.id);
  const next = saved.includes(productId) ? saved.filter((id) => id !== productId) : [productId, ...saved].slice(0, 100);
  await db.collection("wishlists").doc(user.id).set({ product_ids: next });
  revalidatePath("/wishlist");
  redirect(back);
}
