// An in-memory stand-in for the parts of Firestore this app uses. It keeps the two rules that most often
// break real code: a transaction reads everything before it writes, and a failed one writes nothing.
import type { Firestore } from "firebase-admin/firestore";

type Data = Record<string, unknown>;
type Filter = [string, string, unknown];

const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

const matches = (data: Data, [field, op, value]: Filter) => {
  const found = data[field];
  if (op === "==") return found === value;
  // Firestore compares only values of the same type, so null never matches a range.
  if (typeof found !== typeof value) return false;
  return op === "<" ? (found as string) < (value as string) : (found as string) > (value as string);
};

export function fakeFirestore() {
  const store = new Map<string, Map<string, Data>>();
  const table = (name: string) => store.get(name) ?? store.set(name, new Map()).get(name)!;
  let next = 0;

  const snapshot = (ref: DocRef) => {
    const data = clone(table(ref.parent).get(ref.id));
    return { id: ref.id, ref, exists: data !== undefined, data: () => data };
  };

  class DocRef {
    constructor(readonly parent: string, readonly id: string) {}
    async get() { return snapshot(this); }
    async set(data: Data, options?: { merge: boolean }) { table(this.parent).set(this.id, { ...(options?.merge ? table(this.parent).get(this.id) : {}), ...clone(data) }); }
    async update(data: Data) {
      if (!table(this.parent).has(this.id)) throw Object.assign(new Error("No document to update"), { code: 5 });
      await this.set(data, { merge: true });
    }
    async create(data: Data) {
      if (table(this.parent).has(this.id)) throw Object.assign(new Error("Document already exists"), { code: 6 });
      await this.set(data);
    }
    async delete() { table(this.parent).delete(this.id); }
  }

  class Query {
    constructor(readonly name: string, private filters: Filter[] = [], private sort?: [string, string], private max?: number) {}
    where(field: string, op: string, value: unknown) { return new Query(this.name, [...this.filters, [field, op, value]], this.sort, this.max); }
    orderBy(field: string, direction = "asc") { return new Query(this.name, this.filters, [field, direction], this.max); }
    limit(n: number) { return new Query(this.name, this.filters, this.sort, n); }
    count() { return { get: async () => { const { size } = await this.get(); return { data: () => ({ count: size }) }; } }; }
    async get() {
      let found = [...table(this.name)].filter(([, d]) => this.filters.every((f) => matches(d, f)));
      if (this.sort) {
        const [field, direction] = this.sort;
        found.sort(([, a], [, b]) => (a[field] as string | number) === b[field] ? 0 : ((a[field] as string) < (b[field] as string) ? -1 : 1) * (direction === "desc" ? -1 : 1));
      }
      if (this.max) found = found.slice(0, this.max);
      const docs = found.map(([id]) => snapshot(new DocRef(this.name, id)));
      return { docs, size: docs.length, empty: !docs.length };
    }
  }

  class Collection extends Query {
    doc(id = `doc${String(++next).padStart(17, "0")}`) { return new DocRef(this.name, id); }
    async add(data: Data) { const ref = this.doc(); await ref.set(data); return ref; }
  }

  function writer() {
    const writes: (() => Promise<void>)[] = [];
    const creating: DocRef[] = [];
    return {
      writes,
      set: (ref: DocRef, data: Data, options?: { merge: boolean }) => { const copy = clone(data); writes.push(() => ref.set(copy, options)); },
      update: (ref: DocRef, data: Data) => { const copy = clone(data); writes.push(() => ref.update(copy)); },
      delete: (ref: DocRef) => { writes.push(() => ref.delete()); },
      create: (ref: DocRef, data: Data) => { const copy = clone(data); creating.push(ref); writes.push(() => ref.set(copy)); },
      async commit() {
        const clash = creating.find((ref) => table(ref.parent).has(ref.id));
        if (clash) throw Object.assign(new Error("Document already exists"), { code: 6 });
        for (const write of writes) await write();
      },
    };
  }

  let queue: Promise<unknown> = Promise.resolve();
  const db = {
    collection: (name: string) => new Collection(name),
    batch: writer,
    runTransaction<T>(run: (tx: unknown) => Promise<T>) {
      // One at a time, which is the outcome Firestore's retries guarantee.
      const result = queue.then(async () => {
        const w = writer();
        const get = async (target: DocRef | Query) => {
          if (w.writes.length) throw new Error("Firestore transactions require all reads to be executed before all writes");
          return target.get();
        };
        const value = await run({ ...w, get });
        await w.commit();
        return value;
      });
      queue = result.catch(() => {});
      return result;
    },
    /** For tests: every document of a collection. */
    dump: <T>(name: string) => [...table(name)].map(([id, d]) => ({ ...clone(d), id }) as T),
  };
  return db as unknown as Firestore & { dump: typeof db.dump };
}
