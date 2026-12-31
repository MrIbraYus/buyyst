"use server";
import { requirePermission } from "@/lib/security/guard";

/** Chats waiting for a staff reply. */
export async function waitingChats(): Promise<number> {
  const { supabase } = await requirePermission("support.manage", "/admin/support");
  const { count } = await supabase.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open");
  return count ?? 0;
}
