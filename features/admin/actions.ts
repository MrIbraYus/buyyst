"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/security/guard";
import { applyFilters, parseListParams } from "./query";
import { parseCsv, parseFields, slugify, toMinor } from "./parse";
import { bulkActions, RESOURCES } from "./resources";

export type State = { message?: string; done?: boolean };
type DbError = { code?: string; message: string };

const explain = (e: DbError) =>
  e.code === "23505" ? "That value is already used." :
  e.code === "23503" ? "Other records still depend on this, so it cannot be removed." :
  e.code === "23514" ? "A value breaks a rule (check prices, dates and limits)." :
  e.code === "42501" ? "You do not have permission to do that." :
  e.code === "P0001" ? `${e.message.charAt(0).toUpperCase()}${e.message.slice(1)}.` : `Could not save: ${e.message}`;

function resolve(key: unknown) {
  const resource = RESOURCES[String(key)];
  if (!resource) throw new Error("Unknown resource");
  return resource;
}

export async function saveRecord(_: State, form: FormData): Promise<State> {
  const key = String(form.get("_resource"));
  const resource = resolve(key);
  const id = String(form.get("_id") ?? "");
  const base = `/${resource.area}/${key}`;
  const { supabase } = await requirePermission(resource.permission, base);
  if (!resource.fields || (!id && !resource.create)) return { message: "This cannot be edited here." };
  const { row, errors } = parseFields(resource.fields, form, !id);
  if (errors.length) return { message: errors.join(". ") };
  const column = resource.idColumn ?? "id";
  const query = id ? supabase.from(resource.table).update(row).eq(column, id) : supabase.from(resource.table).insert(row);
  const { data, error } = await query.select(column).maybeSingle();
  if (error) return { message: explain(error) };
  if (!data) return { message: "Nothing was changed. You may not have permission." };
  revalidatePath("/", "layout");
  if (!id) redirect(`${base}/${encodeURIComponent((data as unknown as Record<string, string>)[column])}`);
  return { message: "Saved." };
}

export async function deleteRecord(_: State, form: FormData): Promise<State> {
  const key = String(form.get("_resource"));
  const resource = resolve(key);
  const base = `/${resource.area}/${key}`;
  const { supabase } = await requirePermission(resource.permission, base);
  if (!resource.remove) return { message: "These records cannot be deleted." };
  if (form.get("confirm") !== "on") return { message: "Tick the box to confirm." };
  const { error } = await supabase.from(resource.table).delete().eq(resource.idColumn ?? "id", String(form.get("_id")));
  if (error) return { message: explain(error) };
  revalidatePath("/", "layout");
  redirect(base);
}

export async function adjustStock(_: State, form: FormData): Promise<State> {
  const { supabase } = await requirePermission("inventory.manage", "/admin/inventory");
  const parsed = z.object({ variant: z.uuid(), delta: z.coerce.number().int().min(-100000).max(100000), reason: z.string().trim().min(1).max(200) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success || !parsed.data.delta) return { message: "Choose a variant, a non-zero whole number and a reason." };
  const { variant, delta, reason } = parsed.data;
  const { error } = await supabase.rpc("adjust_stock", { p_variant: variant, p_delta: delta, p_reason: reason });
  if (error) return { message: error.code === "23514" ? "That would take stock below zero or below what is reserved." : explain(error) };
  revalidatePath("/admin/inventory");
  return { message: "Stock updated." };
}

export async function replyAsStaff(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requirePermission("support.manage", "/admin/support");
  const parsed = z.object({ ticket_id: z.uuid(), body: z.string().trim().min(1).max(5000) }).safeParse(Object.fromEntries([...form].filter(([k]) => !k.startsWith("$"))));
  if (!parsed.success) return { message: "Write a reply first." };
  const { error } = await supabase.from("support_messages").insert({ ...parsed.data, author: user.id });
  revalidatePath(`/admin/support/${parsed.data.ticket_id}`);
  return { message: error ? explain(error) : "Sent." };
}

export async function importProducts(_: State, form: FormData): Promise<State> {
  const { supabase } = await requirePermission("catalogue.manage", "/admin/products/import");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { message: "Choose a CSV file." };
  if (file.size > 500_000) return { message: "Use a file under 500 KB." };
  const [header = [], ...rows] = parseCsv(await file.text());
  const at = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
  if (at("title") < 0 || at("sku") < 0 || at("price") < 0) return { message: "The first line must include title, sku and price." };
  if (rows.length > 200) return { message: "Import at most 200 rows at a time." };
  const problems: string[] = [];
  let made = 0;
  for (const [index, row] of rows.entries()) {
    const get = (name: string) => (at(name) < 0 ? "" : (row[at(name)] ?? "").trim());
    const title = get("title"), sku = get("sku"), price = toMinor(get("price"));
    if (!title || !sku || price === null) { problems.push(`Line ${index + 2}: needs a title, sku and price`); continue; }
    const product = await supabase.from("products").insert({ title, slug: slugify(`${title}-${sku}`), description: get("description"), status: "draft" }).select("id").single();
    if (product.error) { problems.push(`Line ${index + 2}: ${explain(product.error)}`); continue; }
    const variant = await supabase.from("product_variants").insert({ product_id: product.data.id, sku, price_minor: price, availability: "out_of_stock" });
    if (variant.error) {
      await supabase.from("products").delete().eq("id", product.data.id);
      problems.push(`Line ${index + 2}: ${explain(variant.error)}`);
      continue;
    }
    made++;
  }
  revalidatePath("/admin/products");
  return { message: `${made} draft products created. ${problems.slice(0, 10).join(". ")}` };
}

export async function setRolePermissions(_: State, form: FormData): Promise<State> {
  const roleId = z.uuid().parse(form.get("role_id"));
  const chosen = z.array(z.string().max(60)).max(100).parse(form.getAll("permission"));
  const { supabase } = await requirePermission("roles.manage", "/super-admin/roles");
  const role = await supabase.from("roles").select("key").eq("id", roleId).maybeSingle();
  if (!role.data || role.data.key === "super_admin") return { message: "The Super Admin role cannot be changed." };
  const current = await supabase.from("role_permissions").select("permission_key").eq("role_id", roleId);
  if (current.error) return { message: explain(current.error) };
  const had = current.data.map((r) => r.permission_key as string);
  const add = chosen.filter((p) => !had.includes(p)), drop = had.filter((p) => !chosen.includes(p));
  if (add.length) {
    const { error } = await supabase.from("role_permissions").insert(add.map((permission_key) => ({ role_id: roleId, permission_key })));
    if (error) return { message: explain(error) };
  }
  if (drop.length) {
    const { error } = await supabase.from("role_permissions").delete().eq("role_id", roleId).in("permission_key", drop);
    if (error) return { message: explain(error) };
  }
  revalidatePath(`/super-admin/roles/${roleId}`);
  return { message: "Permissions saved." };
}

export async function grantRole(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requirePermission("roles.manage", "/super-admin/staff");
  const email = z.email().safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  const roleId = z.uuid().safeParse(form.get("role_id"));
  if (!email.success || !roleId.success) return { message: "Enter an email and choose a role." };
  const person = await supabase.from("profiles").select("id").eq("email", email.data).maybeSingle();
  if (!person.data) return { message: "No account has that email. Ask them to register first." };
  const { error } = await supabase.from("user_roles").insert({ user_id: person.data.id, role_id: roleId.data, granted_by: user.id });
  revalidatePath("/super-admin/staff");
  return { message: error ? explain(error) : "Role granted." };
}

export async function revokeRole(_: State, form: FormData): Promise<State> {
  const { supabase } = await requirePermission("roles.manage", "/super-admin/staff");
  if (form.get("confirm") !== "on") return { message: "Tick the box to confirm." };
  const { error } = await supabase.from("user_roles").delete().eq("user_id", z.uuid().parse(form.get("user_id"))).eq("role_id", z.uuid().parse(form.get("role_id")));
  revalidatePath("/super-admin/staff");
  return { message: error ? (error.message.includes("last active") ? "The last Super Admin cannot be removed." : explain(error)) : "Role removed." };
}

export async function setUserStatus(_: State, form: FormData): Promise<State> {
  const { supabase } = await requirePermission("roles.manage", "/super-admin/users");
  const parsed = z.object({ user_id: z.uuid(), status: z.enum(["active", "suspended"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: "Invalid request." };
  const { error } = await supabase.rpc("set_user_status", { p_user: parsed.data.user_id, p_status: parsed.data.status });
  revalidatePath("/super-admin/users");
  return { message: error ? error.message : "Updated." };
}

export async function bulkRecords(_: State, form: FormData): Promise<State> {
  const key = String(form.get("_resource"));
  const resource = resolve(key);
  const base = `/${resource.area}/${key}`;
  const { supabase } = await requirePermission(resource.permission, base);
  const action = String(form.get("_action"));
  if (!bulkActions(resource).some((b) => b.value === action)) return { message: "Choose an action." };
  if (form.get("_confirm") !== "on") return { message: "Tick the box to confirm." };
  const column = resource.idColumn ?? "id";
  let ids = form.getAll("id").map(String);
  if (form.get("_scope") === "all") {
    const params = parseListParams(resource, Object.fromEntries(new URLSearchParams(String(form.get("_search")))));
    const { data, error } = await applyFilters(supabase.from(resource.listTable ?? resource.table).select(column), resource, params).limit(501);
    if (error) return { message: explain(error) };
    ids = (data as unknown as Record<string, string>[]).map((r) => r[column]);
  }
  if (!ids.length || ids.length > 500) return { message: "Choose between 1 and 500 records. Narrow the filters if needed." };

  if (resource.table === "products") {
    const parsed = z.array(z.uuid()).safeParse(ids);
    if (!parsed.success) return { message: "Invalid selection." };
    const { data, error } = await supabase.rpc("bulk_product_action", { p_ids: parsed.data, p_action: action, p_value: String(form.get("_value") ?? "") || null });
    if (error) return { message: explain(error) };
    revalidatePath("/", "layout");
    const result = data as { done: number; skipped: { title: string; reason: string }[] };
    const failures = result.skipped.slice(0, 20).map((s) => `${s.title}: ${s.reason}`).join("\n");
    return { done: true, message: `${result.done} updated, ${result.skipped.length} skipped.${failures ? `\n${failures}` : ""}` };
  }

  const [verb, field] = action.split(":");
  const query = verb === "delete" ? supabase.from(resource.table).delete() : supabase.from(resource.table).update({ [field]: verb === "on" });
  const { data, error } = await query.in(column, ids).select(column);
  if (error) return { message: explain(error) };
  revalidatePath("/", "layout");
  return { done: true, message: `${data.length} of ${ids.length} updated.` };
}

export async function duplicateProduct(_: State, form: FormData): Promise<State> {
  const id = z.uuid().parse(form.get("product_id"));
  const { supabase } = await requirePermission("catalogue.manage", "/admin/products");
  const { data, error } = await supabase.rpc("duplicate_product", { p_id: id });
  if (error) return { message: explain(error) };
  revalidatePath("/admin/products");
  redirect(`/admin/products/${data as string}`);
}
