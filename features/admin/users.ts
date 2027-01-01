import type { Firestore } from "firebase-admin/firestore";
import { audit, Refusal } from "@/features/orders/service";
import { ROLE_PERMISSIONS, type Role } from "@/lib/roles";
import type { Profile } from "@/lib/types";

export const ROLE_NAMES: Record<Role, string> = { customer: "Customer", admin: "Admin", super_admin: "Super Admin" };

/** Gives an account another role. Nobody changes their own, so the last Super Admin cannot lock everyone out. */
export async function setRole(db: Firestore, actorId: string, userId: string, role: Role) {
  if (!Object.hasOwn(ROLE_PERMISSIONS, role)) throw new Refusal("choose a role");
  if (actorId === userId) throw new Refusal("you cannot change your own role");
  const ref = db.collection("users").doc(userId);
  const before = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Refusal("that account no longer exists");
    const current = (snap.data() as Profile).role;
    if (current !== role) tx.update(ref, { role });
    return current;
  });
  if (before !== role) await audit(db, actorId, "role.change", "user", userId, { from: before, to: role });
}

export function filterUsers(users: Profile[], params: Record<string, string | string[] | undefined>) {
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim() : "");
  const q = one("q").toLowerCase(), role = one("role");
  return users
    .filter((u) => (!role || u.role === role) && (!q || `${u.full_name} ${u.email} ${u.phone ?? ""}`.toLowerCase().includes(q)))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
}
