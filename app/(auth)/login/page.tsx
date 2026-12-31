import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/features/authentication/actions";
import { AuthForm } from "@/features/authentication/auth-form";
import { safeNext } from "@/lib/security/redirect";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  return (
    <>
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <AuthForm kind="login" next={next} />
      {process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true" && (
        <form action={signInWithGoogle} className="grid">
          <input type="hidden" name="next" value={next} />
          <Button variant="outline">Continue with Google</Button>
        </form>
      )}
      <p className="text-sm"><Link href="/forgot-password" className="underline">Forgot your password?</Link></p>
      <p className="text-sm">New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold underline">Create an account</Link></p>
    </>
  );
}
