"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/security/guard";
import { normalisePhone } from "@/lib/utilities/phone";

export type State = { message?: string };

const text = (max: number) => z.string().trim().min(1, "is required").max(max);
const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const phone = z.string().transform((v, ctx) => normalisePhone(v) ?? (ctx.addIssue({ code: "custom", message: "must be a valid number" }), z.NEVER));

const profileSchema = z.object({ full_name: text(100), phone, alt_phone: z.union([z.literal("").transform(() => null), phone]) });
const addressSchema = z.object({
  full_name: text(100), phone, region: text(60), city: text(60), area: text(100), street: text(200),
  ghana_post_gps: optional(20), landmark: optional(200), instructions: optional(500),
});
const ticketSchema = z.object({ subject: text(150), body: text(5000) });

const explain = (e: z.ZodError) => e.issues.map((i) => `${String(i.path[0]).replaceAll("_", " ")} ${i.message}`).join(". ");
const fields = (form: FormData) => Object.fromEntries([...form].filter(([k]) => !k.startsWith("$")));

export async function saveProfile(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requireUser("/account/profile");
  const parsed = profileSchema.safeParse(fields(form));
  if (!parsed.success) return { message: explain(parsed.error) };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  revalidatePath("/account", "layout");
  return { message: error ? "Could not save. Try again." : "Saved." };
}

export async function addAddress(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requireUser("/account/addresses");
  const parsed = addressSchema.safeParse(fields(form));
  if (!parsed.success) return { message: explain(parsed.error) };
  const { count } = await supabase.from("user_addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const { error } = await supabase.from("user_addresses").insert({ ...parsed.data, user_id: user.id, is_default: !count });
  revalidatePath("/account/addresses");
  return { message: error ? "Could not save. Try again." : "Address added." };
}

export async function changeAddress(form: FormData) {
  const { supabase, user } = await requireUser("/account/addresses");
  const id = z.uuid().parse(form.get("id"));
  if (form.get("intent") === "delete") await supabase.from("user_addresses").delete().eq("id", id).eq("user_id", user.id);
  else {
    await supabase.from("user_addresses").update({ is_default: false }).eq("user_id", user.id);
    await supabase.from("user_addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
  }
  revalidatePath("/account/addresses");
}

export async function markAllRead() {
  const { supabase, user } = await requireUser("/account/notifications");
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/account/notifications");
}

export async function openTicket(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requireUser("/account/support");
  const parsed = ticketSchema.safeParse(fields(form));
  if (!parsed.success) return { message: explain(parsed.error) };
  const { data, error } = await supabase.from("support_tickets").insert({ user_id: user.id, subject: parsed.data.subject }).select("id").single();
  if (error) return { message: "Could not send. Try again." };
  const reply = await supabase.from("support_messages").insert({ ticket_id: data.id, author: user.id, body: parsed.data.body });
  revalidatePath("/account/support");
  if (reply.error) return { message: "The chat was opened but the message did not save. Open it and send it again." };
  redirect(`/account/support/${data.id}`);
}

export async function replyTicket(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requireUser("/account/support");
  const parsed = z.object({ ticket_id: z.uuid(), body: text(5000) }).safeParse(fields(form));
  if (!parsed.success) return { message: explain(parsed.error) };
  const { error } = await supabase.from("support_messages").insert({ ...parsed.data, author: user.id });
  revalidatePath(`/account/support/${parsed.data.ticket_id}`);
  return { message: error ? "Could not send. Try again." : "Sent." };
}

export async function requestDeletion(_: State, form: FormData): Promise<State> {
  const { supabase, user } = await requireUser("/account/settings");
  if (form.get("confirm") !== "on") return { message: "Tick the box to confirm." };
  const { error } = await supabase.from("profiles").update({ deletion_requested_at: new Date().toISOString() }).eq("id", user.id);
  return { message: error ? "Could not send the request." : "Your deletion request has been recorded." };
}
