import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { rows } from "@/lib/db";
import type { Notification } from "@/lib/types";

export async function customerNotifications(db: Firestore, userId: string) {
  const found = await rows<Notification>(db.collection("notifications").where("user_id", "==", userId));
  return found.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100);
}

export const unreadNotifications = (db: Firestore, userId: string) =>
  rows<Notification>(db.collection("notifications").where("user_id", "==", userId).where("read_at", "==", null));
