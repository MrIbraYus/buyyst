import { describe, expect, it } from "vitest";
import { catalogueMark, newMark, PART, readMark, savedCopy, stockMark } from "../lib/catalogue-cache";
import { listAllOrders, listAllProducts } from "../features/admin/queries";
import { countUnread } from "../features/notifications/queries";
import { notify } from "../features/orders/service";
import { fakeFirestore } from "./support/firestore";

describe("the saved copy of the shop", () => {
  const setup = async () => {
    const db = fakeFirestore();
    const calls = { build: 0, patch: 0 };
    await catalogueMark(db).set(newMark());
    const read = async (text = "x") => savedCopy(db, "products", await readMark(db),
      async () => { calls.build++; return [text]; },
      async (old) => { calls.patch++; return [...old, "changed"]; });
    return { db, calls, read };
  };

  it("is built once, then read from what was saved", async () => {
    const { calls, read } = await setup();
    await read();
    expect(await read()).toEqual(["x"]);
    expect(calls).toEqual({ build: 1, patch: 0 });
  });

  it("takes in only what changed after a sale, and is built again after a staff change", async () => {
    const { db, calls, read } = await setup();
    await read();
    await catalogueMark(db).set(stockMark(), { merge: true });
    expect(await read()).toEqual(["x", "changed"]);
    expect(await read()).toEqual(["x", "changed"]);
    expect(calls).toEqual({ build: 1, patch: 1 });
    await catalogueMark(db).set(newMark());
    expect(await read("y")).toEqual(["y"]);
    expect(calls).toEqual({ build: 2, patch: 1 });
  });

  it("splits a large catalogue into several documents and puts it together again", async () => {
    const { db, calls, read } = await setup();
    const large = "₵".repeat(PART * 2);
    await read(large);
    expect(db.dump("shop_cache").length).toBe(3);
    expect(await read()).toEqual([large]);
    expect(calls.build).toBe(1);
  });
});

describe("staff lists and notifications", () => {
  it("show a changed product or order without reading the others again", async () => {
    const db = fakeFirestore();
    const old = "2020-01-01T00:00:00.000Z";
    for (const name of ["products", "orders"]) await db.collection(name).doc("a").set({ name: "first", created_at: old, updated_at: old });
    expect(await listAllProducts(db)).toHaveLength(1);
    expect(await listAllOrders(db)).toHaveLength(1);
    // Rewritten without a new time, so a list that reads only changes keeps the saved one.
    await db.collection("products").doc("a").set({ name: "unseen", updated_at: old });
    for (const name of ["products", "orders"]) await db.collection(name).doc("b").set({ name: "new", created_at: old, updated_at: new Date().toISOString() });
    await catalogueMark(db).set(stockMark(), { merge: true });
    expect((await listAllProducts(db)).map((p) => (p as unknown as { name: string }).name)).toEqual(["first", "new"]);
    expect(await listAllOrders(db)).toHaveLength(2);
  });

  it("keeps the newest notification on the account and counts unread ones", async () => {
    const db = fakeFirestore();
    await db.collection("users").doc("u").set({ email: "a@example.com" });
    const note = { key: "k", user_id: "u", type: "order_placed", title: "Placed", body: "", href: "/" };
    await notify(db, [note]);
    await notify(db, [{ ...note, title: "Again" }]);
    expect((await db.collection("users").doc("u").get()).data()?.latest_note.title).toBe("Placed");
    expect(await countUnread(db, "u")).toBe(1);
  });
});
