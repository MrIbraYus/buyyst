import { afterEach, describe, expect, it, vi } from "vitest";
import { supabaseEnv } from "@/lib/env";

afterEach(() => vi.unstubAllEnvs());

describe("supabaseEnv", () => {
  it("is null when unset or malformed, so callers fail closed", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(supabaseEnv()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "not-a-url");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "x".repeat(40));
    expect(supabaseEnv()).toBeNull();
  });
  it("returns both public values when valid", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "x".repeat(40));
    expect(supabaseEnv()).toEqual({ url: "https://example.supabase.co", anonKey: "x".repeat(40) });
  });
});
