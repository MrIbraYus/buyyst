"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeNext } from "@/lib/redirect";
import type { Notification } from "@/lib/types";
import { customerNotifications } from "./queries";

/** Marks one notification read and goes to what it is about. */
export async function openNotification(form: FormData) {
  const { db, user } = await requireUser("/account/notifications");
  // Notification ids are built from the event, so they carry ":" and ",".
  const id = String(form.get("id")).replace(/\//g, "").slice(0, 1500);
  const found = id ? ((await db.collection("notifications").doc(id).get()).data() as Notification | undefined) : undefined;
  if (found?.user_id === user.id) await db.collection("notifications").doc(id).update({ read_at: new Date().toISOString() });
  revalidatePath("/account", "layout");
  redirect(safeNext(found?.user_id === user.id ? found.href : undefined, "/account/notifications"));
}

export async function markAllRead() {
  const { db, user } = await requireUser("/account/notifications");
  const unread = (await customerNotifications(db, user.id)).filter((n) => !n.read_at);
  const batch = db.batch();
  for (const n of unread) batch.update(db.collection("notifications").doc(n.id), { read_at: new Date().toISOString() });
  await batch.commit();
  revalidatePath("/account", "layout");
}
