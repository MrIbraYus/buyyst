import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { unreadNotifications } from "@/features/notifications/queries";
import { firebase } from "./firebase";
import { ROLE_PERMISSIONS, type Permission } from "./roles";
import { sessionCookie } from "./session";
import type { Profile } from "./types";

/** The signed-in person, checked with Firebase on every request, with their current account status. */
export const getSession = cache(async () => {
  const fb = firebase();
  const cookie = await sessionCookie();
  if (!fb || !cookie) return null;
  // Refuses a session that has been revoked, disabled or has expired.
  const claims = await fb.auth.verifySessionCookie(cookie, true).catch(() => null);
  if (!claims?.email) return null;
  const ref = fb.db.collection("users").doc(claims.uid);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const profile = { ...(snap.data() as Profile), id: claims.uid };
  // Catches up after a confirmed change of email address.
  if (profile.email !== claims.email) await ref.update({ email: (profile.email = claims.email) });
  return { db: fb.db, user: { id: claims.uid, email: claims.email }, profile };
});

/** For pages and actions that need an account. Comes back to `next` after signing in. */
export async function requireUser(next: string) {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (session.profile.status !== "active") redirect("/suspended");
  return session;
}

export async function myPermissions(): Promise<readonly Permission[]> {
  const session = await getSession();
  return session && session.profile.status === "active" ? ROLE_PERMISSIONS[session.profile.role] ?? [] : [];
}

/** For staff pages and actions. Anyone without the permission gets "not found". */
export async function requirePermission(permission: Permission, next: string) {
  const session = await requireUser(next);
  if (!(await myPermissions()).includes(permission)) notFound();
  return session;
}

export const unreadCount = cache(async () => {
  const session = await getSession();
  if (!session) return 0;
  return (await unreadNotifications(session.db, session.user.id)).length;
});
