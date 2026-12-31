import { z } from "zod";

const publicSchema = z.object({ url: z.url(), anonKey: z.string().min(20) });

/** Null when Supabase is not configured; callers must degrade honestly and fail closed. */
export function supabaseEnv() {
  const parsed = publicSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
  return parsed.success ? parsed.data : null;
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
