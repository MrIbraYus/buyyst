import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SUPABASE_SHIM } from "./setup";

const setup = readFileSync(new URL("../../supabase/setup.sql", import.meta.url), "utf8");
const fresh = async () => {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(SUPABASE_SHIM);
  return db;
};
const tables = async (db: PGlite) => (await db.query("select tablename from pg_tables where schemaname = 'public'")).rows.length;

describe("supabase/setup.sql", () => {
  it("builds an empty database", async () => {
    const db = await fresh();
    await db.exec(setup);
    expect(await tables(db)).toBeGreaterThan(70);
  }, 60_000);
  it("changes nothing when the database already has a clashing table", async () => {
    const db = await fresh();
    await db.exec("create table public.audit_logs (id int)");
    await expect(db.exec(setup)).rejects.toThrow(/already has tables/);
    await db.exec("rollback");
    expect(await tables(db)).toBe(1);
  }, 60_000);
});
