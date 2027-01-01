import "server-only";
import type { Firestore, Query } from "firebase-admin/firestore";

/** Every document of a query, with its id. */
export async function rows<T>(query: Query): Promise<T[]> {
  return (await query.get()).docs.map((d) => ({ ...d.data(), id: d.id }) as T);
}

export async function row<T>(db: Firestore, collection: string, id: string): Promise<T | null> {
  // An id with a slash would name a different document.
  if (!/^[\w.-]{1,128}$/.test(id)) return null;
  const snap = await db.collection(collection).doc(id).get();
  return snap.exists ? ({ ...snap.data(), id: snap.id } as T) : null;
}
