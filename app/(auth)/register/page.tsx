import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/features/authentication/auth-form";
import { safeNext } from "@/lib/security/redirect";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  return (
    <>
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="text-muted-foreground">You can browse without one. You need it to buy, so we can call you about delivery or pickup.</p>
      <AuthForm kind="register" next={next} />
      <p className="text-sm">Already registered? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold underline">Sign in</Link></p>
    </>
  );
}
