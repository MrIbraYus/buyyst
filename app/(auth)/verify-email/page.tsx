import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Check your email</h1>
      <p>Open the link we sent you to confirm your address, then sign in.</p>
      <Link href="/login" className="font-semibold underline">Go to sign in</Link>
    </>
  );
}
