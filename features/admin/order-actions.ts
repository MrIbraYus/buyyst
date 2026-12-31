"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/security/guard";
import { STAGES } from "@/features/account/preorder";

type State = { message?: string };
const fields = (form: FormData) => Object.fromEntries([...form].filter(([k]) => !k.startsWith("$")));
const date = z.iso.date();
const note = z.string().trim().max(300).default("");
// The database functions write their refusals for staff to read; other errors are not shown.
const refusal = (error: { code?: string; message: string }) =>
  error.code === "P0001" ? `${error.message.charAt(0).toUpperCase()}${error.message.slice(1)}.` : error.code === "42501" ? "You do not have permission to do that." : "Could not save. Try again.";

async function run(permission: string, fn: string, args: object, done: (data: unknown) => string): Promise<State> {
  const { supabase } = await requirePermission(permission, "/admin/preorders");
  const { data, error } = await supabase.rpc(fn, args);
  if (error) return { message: refusal(error) };
  revalidatePath("/", "layout");
  return { message: done(data) };
}

export async function recordArrival(_: State, form: FormData): Promise<State> {
  const parsed = z.object({ variant: z.uuid(), quantity: z.coerce.number().int().min(1).max(100000) }).safeParse(fields(form));
  if (!parsed.success) return { message: "Enter how many units arrived." };
  return run("inventory.manage", "record_arrival", { p_variant: parsed.data.variant, p_quantity: parsed.data.quantity }, (data) => {
    const r = data as { allocated: number; completed: number; to_stock: number };
    return `${r.allocated} set aside for customers, ${r.completed} preorder${r.completed === 1 ? "" : "s"} now complete, ${r.to_stock} added to stock.`;
  });
}

export async function changeArrivalDate(_: State, form: FormData): Promise<State> {
  const parsed = z.object({ variant: z.uuid(), from: date, to: z.union([date, z.literal("")]), reason: z.string().trim().min(1).max(300) }).safeParse(fields(form));
  if (!parsed.success) return { message: "Choose a date and write a short explanation." };
  const { variant, from, to, reason } = parsed.data;
  return run("orders.manage", "set_preorder_date", { p_variant: variant, p_from: from, p_to: to || null, p_reason: reason }, (n) => `Date changed. ${n} order${n === 1 ? "" : "s"} notified.`);
}

export async function changeStage(_: State, form: FormData): Promise<State> {
  const parsed = z.object({ item: z.uuid(), stage: z.enum(STAGES), message: note }).safeParse(fields(form));
  if (!parsed.success) return { message: "Choose a stage." };
  return run("orders.manage", "set_preorder_stage", { p_item: parsed.data.item, p_stage: parsed.data.stage, p_message: parsed.data.message }, () => "Updated and the customer was notified.");
}

export async function changeOrderStatus(_: State, form: FormData): Promise<State> {
  const parsed = z.object({ order: z.uuid(), status: z.enum(["processing", "ready_for_delivery", "ready_for_pickup", "shipped", "completed", "cancelled"]), message: note }).safeParse(fields(form));
  if (!parsed.success) return { message: "Choose a status." };
  return run("orders.manage", "set_order_status", { p_order: parsed.data.order, p_status: parsed.data.status, p_message: parsed.data.message }, () => "Updated and the customer was notified.");
}
