import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/features/auth/forms";
import { AuthPanel } from "@/features/auth/panel";
import { getSession } from "@/lib/auth";
import { safeNext } from "@/lib/redirect";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function Register({ searchParams }: PageProps<"/register">) {
  const next = safeNext((await searchParams).next);
  if (await getSession()) redirect(next);
  return (
    <AuthPanel title="Create an account">
      <RegisterForm next={next} />
      <p className="mt-4 text-sm text-muted-foreground">See our <Link href="/info/terms" className="underline">terms</Link> and <Link href="/info/privacy" className="underline">privacy policy</Link>.</p>
      <p className="mt-2 text-sm">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="inline-block py-2 font-semibold underline">Sign in</Link></p>
    </AuthPanel>
  );
}
