import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite;
const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
const signUp = async (email: string, confirmed = true) =>
  (await one<{ id: string }>("insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id", [email, confirmed ? new Date().toISOString() : null])).id;
const supers = async () => (await one<{ n: number }>("select count(*)::int as n from user_roles ur join roles r on r.id = ur.role_id where r.key = 'super_admin'")).n;

beforeAll(async () => { db = await createDb(); }, 60_000);

describe("owner account", () => {
  it("promotes only the confirmed owner address, once", async () => {
    await signUp("early@example.test");
    expect(await supers()).toBe(0);
    await db.query("insert into platform_settings (key, value) values ('owner_email', '\"Owner@example.test\"')");
    await signUp("stranger@example.test");
    const owner = await signUp("owner@example.test", false);
    expect(await supers()).toBe(0);
    await db.query("update auth.users set email_confirmed_at = now() where id = $1", [owner]);
    expect(await supers()).toBe(1);
    await signUp("owner@example.test");
    expect(await supers()).toBe(1);
  });
});

describe("chat", () => {
  it("marks who is waiting and keeps chats private", async () => {
    const customer = await signUp("c1@example.test");
    const other = await signUp("c2@example.test");
    const staff = (await one<{ id: string }>("select id from auth.users where email = 'owner@example.test' order by email_confirmed_at limit 1")).id;
    const say = (author: string, ticket: string) => as(db, "authenticated", author, () => one("insert into support_messages (ticket_id, author, body) values ($1, $2, 'hi')", [ticket, author]));
    const ticket = await as(db, "authenticated", customer, () => one<{ id: string }>("insert into support_tickets (user_id, subject) values ($1, 'Help') returning id", [customer]));
    await say(customer, ticket.id);
    await say(staff, ticket.id);
    expect(await one("select status from support_tickets where id = $1", [ticket.id])).toEqual({ status: "pending" });
    await say(customer, ticket.id);
    expect(await one("select status from support_tickets where id = $1", [ticket.id])).toEqual({ status: "open" });
    expect(await as(db, "authenticated", other, () => one("select count(*)::int as n from support_messages"))).toEqual({ n: 0 });
    await expect(say(other, ticket.id)).rejects.toThrow(/row-level security/);
    await expect(as(db, "anon", null, () => one("select * from support_tickets"))).rejects.toThrow(/permission denied/);
  });
});
