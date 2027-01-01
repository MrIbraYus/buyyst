"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Greets someone who has just signed in, once. */
export function Welcome() {
  const path = usePathname();
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    const found = document.cookie.split("; ").find((c) => c.startsWith("welcome="));
    if (!found) return;
    const timer = setTimeout(() => {
      document.cookie = "welcome=; max-age=0; path=/";
      setName(decodeURIComponent(found.slice("welcome=".length)));
    });
    return () => clearTimeout(timer);
  }, [path]);

  useEffect(() => {
    if (name === null) return;
    const timer = setTimeout(() => setName(null), 6000);
    return () => clearTimeout(timer);
  }, [name]);

  return (
    // Always present, so that screen readers announce the greeting when it appears.
    <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-center">
      {name !== null && (
        <p className="pointer-events-auto flex items-center gap-3 rounded-full bg-forest py-2 pr-2 pl-5 font-semibold text-lace shadow-lg">
          {name ? `Welcome, ${name}!` : "Welcome!"}
          <button type="button" onClick={() => setName(null)} aria-label="Dismiss" className="grid size-9 place-items-center rounded-full">✕</button>
        </p>
      )}
    </div>
  );
}
