import "server-only";
import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";

/** Verified user for this request, or a redirect to sign in. */
export async function requireUser(next: string) {
  const supabase = await serverClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const { data: profile } = await supabase.from("profiles").select("status").eq("id", user.id).maybeSingle();
  if (profile?.status === "suspended") redirect("/contact");
  return { supabase, user };
}

/** Server-side permission check; answers 404 so admin surfaces are not advertised. */
export async function requirePermission(permission: string, next: string) {
  const session = await requireUser(next);
  const { data, error } = await session.supabase.rpc("has_permission", { p: permission });
  if (error || data !== true) notFound();
  return session;
}
