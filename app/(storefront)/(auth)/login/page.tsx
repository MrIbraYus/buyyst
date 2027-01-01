import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/forms";
import { AuthPanel } from "@/features/auth/panel";
import { getSession } from "@/lib/auth";
import { safeNext } from "@/lib/redirect";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const registered = query.registered !== undefined;
  const session = await getSession();
  if (session && session.profile.status === "active") redirect(next);
  return (
    <AuthPanel title="Sign in">
      {registered && (
        <div role="status" className="mb-4 rounded-control bg-lime/30 p-3 text-sm">
          <p className="font-bold">Registration successful</p>
          <p>Your account is ready. Sign in below.</p>
        </div>
      )}
      <LoginForm next={next} />
      <p className="mt-4 text-sm"><Link href="/forgot-password" className="inline-block py-2 underline">Forgotten your password?</Link></p>
      <p className="text-sm">New to Buyyst? <Link href={`/register?next=${encodeURIComponent(next)}`} className="inline-block py-2 font-semibold underline">Create an account</Link></p>
    </AuthPanel>
  );
}
