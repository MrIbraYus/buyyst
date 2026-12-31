"use server";
import { z } from "zod";
import { serverClient } from "@/lib/supabase/server";

export async function subscribe(_: { message?: string }, form: FormData): Promise<{ message?: string }> {
  const email = z.email().max(254).safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { message: "Enter a valid email address." };
  const supabase = await serverClient();
  if (!supabase) return { message: "Sign-ups are not open yet. Please check back soon." };
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: email.data });
  // A duplicate answers the same way, so the list cannot be probed.
  if (error && error.code !== "23505") return { message: "We could not save that. Please try again." };
  return { message: "You’re on the list." };
}
