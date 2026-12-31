"use client";
import { useActionState } from "react";
import { subscribe } from "@/features/catalogue/newsletter-actions";

export function Newsletter() {
  const [state, action, pending] = useActionState<{ message?: string }, FormData>(subscribe, {});
  return (
    <section aria-labelledby="newsletter" className="grid gap-4 grid-cols-1 rounded-card bg-ice p-6 text-forest sm:grid-cols-2 sm:items-center sm:p-10">
      <h2 id="newsletter" className="text-2xl font-bold">Hear about new drops first</h2>
      <form action={action} className="grid grid-cols-1 gap-2">
        <div className="flex gap-2">
          <input type="email" name="email" required aria-label="Email address" placeholder="you@example.com" className="min-h-12 w-0 min-w-0 flex-1 rounded-full bg-white px-4 text-black" />
          <button disabled={pending} className="min-h-12 rounded-full bg-forest px-5 text-sm font-bold text-lace disabled:opacity-60">Subscribe</button>
        </div>
        <p role="status" className="min-h-5 text-sm font-semibold">{state.message}</p>
      </form>
    </section>
  );
}
