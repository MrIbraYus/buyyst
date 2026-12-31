import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">We couldn’t find that page</h1>
      <Link href="/" className="font-semibold underline underline-offset-4">Back to the shop</Link>
    </main>
  );
}
