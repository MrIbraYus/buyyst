import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { rows } from "@/lib/db";
import type { Address } from "@/lib/types";

/** The default first, then oldest first. */
export async function listAddresses(db: Firestore, userId: string) {
  const found = await rows<Address>(db.collection("addresses").where("user_id", "==", userId));
  return found.sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.created_at.localeCompare(b.created_at));
}
