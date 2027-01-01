import type { Firestore } from "firebase-admin/firestore";

/**
 * The catalogue is hundreds of documents, and reading them all is what uses up the database's daily allowance.
 * So every change leaves a new mark in one small document, and the shop reads everything again only when the mark moves.
 */
export const catalogueMark = (db: Firestore) => db.collection("meta").doc("catalogue");
export const newMark = () => ({ version: crypto.randomUUID() });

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
    read<T>(key: string, load: () => Promise<T>): Promise<T> {
      const old = store.get(key);
      if (old && Date.now() - old.checked < check) return old.value as Promise<T>;
      const entry = { checked: Date.now(), at: 0, version: "" } as Entry;
      entry.value = (async () => {
        const now = await version();
        if (old && old.version === now && Date.now() - old.at < keep) {
          Object.assign(entry, { at: old.at, version: now });
          return old.value;
        }
        const value = await load();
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
