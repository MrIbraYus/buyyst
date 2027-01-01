import "server-only";
import type { Firestore } from "firebase-admin/firestore";

/** Saved product ids, newest first. */
export async function wishlist(db: Firestore, userId: string): Promise<string[]> {
  return (await db.collection("wishlists").doc(userId).get()).data()?.product_ids ?? [];
}
