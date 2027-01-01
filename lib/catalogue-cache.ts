import type { Firestore } from "firebase-admin/firestore";

/**
 * The database allows only so many reads a day, and the catalogue is hundreds of documents. So what the shop
 * reads is also saved as a few large documents, and every change leaves a new mark in one small document.
 * A running copy of the shop keeps what it read until the mark moves; a newly started one reads the saved copy.
 */
export const catalogueMark = (db: Firestore) => db.collection("meta").doc("catalogue");
/** For a staff change: anything may differ, so the saved copy is made again. */
export const newMark = () => { const id = crypto.randomUUID(); return { version: id, full: id }; };
/** For a sale or a stock movement, written with merge: only the products changed since are read again. */
export const stockMark = () => ({ version: crypto.randomUUID() });
export async function readMark(db: Firestore) {
  const data = (await catalogueMark(db).get()).data();
  return `${data?.version ?? ""}|${data?.full ?? ""}`;
}

/** Characters per saved document: small enough to stay under the database's 1 MB, whatever the letters. */
export const PART = 300_000;
const MAX_AGE = 6 * 60 * 60_000;
/** Allows for clocks that differ between servers when asking what changed. */
const OVERLAP = 5 * 60_000;
type Head = { version: string; full: string; full_at: number; synced: number; stamp: string; parts: number; text: string };

/**
 * `build` reads everything from the source. `patch` brings an older copy up to date after stock has moved,
 * and returns the copy it was given when nothing of its own changed. Without `patch`, stock does not matter to it.
 */
export async function savedCopy<T>(db: Firestore, key: string, mark: string, build: () => Promise<T>, patch?: (old: T, since: string) => Promise<T>): Promise<T> {
  const [version, full] = mark.split("|");
  const part = (i: number) => db.collection("shop_cache").doc(i ? `${key}.${i}` : key);
  const head = (await part(0).get()).data() as Head | undefined;
  let old: T | undefined;
  if (head && head.full === full && Date.now() - head.full_at < MAX_AGE) {
    const rest = await Promise.all(Array.from({ length: head.parts - 1 }, (_, i) => part(i + 1).get()));
    // A part written by a different save would make nonsense of the text.
    if (rest.every((r) => r.data()?.stamp === head.stamp)) old = JSON.parse(head.text + rest.map((r) => r.data()!.text).join("")) as T;
  }
  const started = Date.now();
  let value: T;
  if (old === undefined) value = await build();
  else if (head!.version === version || !patch) return old;
  else {
    value = await patch(old, new Date(head!.synced - OVERLAP).toISOString());
    if (value === old) return old;
  }

  const text = JSON.stringify(value);
  const parts = Math.max(1, Math.ceil(text.length / PART));
  const stamp = crypto.randomUUID();
  const batch = db.batch();
  for (let i = 0; i < parts; i++) {
    const piece = { stamp, text: text.slice(i * PART, (i + 1) * PART) };
    batch.set(part(i), i ? piece : { ...piece, parts, version, full, full_at: old === undefined ? started : head!.full_at, synced: started });
  }
  // The page can be shown even if the copy cannot be saved.
  await batch.commit().catch((error) => console.error("Shop copy not saved", key, error.message));
  return value;
}

/** The documents changed since a saved list was made, laid over it. Deletions need a new mark instead. */
export async function changedSince<T extends { id: string }>(db: Firestore, collection: string, old: T[], since: string, keep: (item: T) => boolean = () => true) {
  const found = await db.collection(collection).where("updated_at", ">", since).get();
  if (found.empty) return old;
  const changed = found.docs.map((d) => ({ ...d.data(), id: d.id }) as unknown as T);
  const ids = new Set(changed.map((c) => c.id));
  return [...old.filter((o) => !ids.has(o.id)), ...changed.filter(keep)];
}

type Entry = { checked: number; at: number; version: string; value: Promise<unknown> };

/** Keeps reads in memory. Each is checked against the mark every `check` ms, and re-read anyway after `keep` ms. */
export function cacheByMark(mark: () => Promise<string>, check: number, keep: number) {
  const store = new Map<string, Entry>();
  let latest: { at: number; value: Promise<string> } | undefined;

  const version = () => {
    if (!latest || Date.now() - latest.at >= check) {
      latest = { at: Date.now(), value: mark() };
      latest.value.catch(() => { latest = undefined; });
    }
    return latest.value;
  };

  return {
    read<T>(key: string, load: (mark: string) => Promise<T>): Promise<T> {
      const old = store.get(key);
      if (old && Date.now() - old.checked < check) return old.value as Promise<T>;
      const entry = { checked: Date.now(), at: 0, version: "" } as Entry;
      entry.value = (async () => {
        const now = await version();
        if (old && old.version === now && Date.now() - old.at < keep) {
          Object.assign(entry, { at: old.at, version: now });
          return old.value;
        }
        const value = await load(now);
        Object.assign(entry, { at: Date.now(), version: now });
        return value;
      })();
      store.set(key, entry);
      entry.value.catch(() => store.delete(key));
      return entry.value as Promise<T>;
    },
    clear() { store.clear(); latest = undefined; },
  };
}
