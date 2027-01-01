"use client";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

type Hit = { name: string; slug: string };

/** Searches without reloading the page (and as a plain form without scripts), with suggestions added when scripts run. */
export function SearchBox() {
  const [term, setTerm] = useState("");
  const [found, setFound] = useState<{ term: string; hits: Hit[] }>({ term: "", hits: [] });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: abort.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((hits: Hit[]) => setFound({ term: q, hits }))
        .catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [term]);

  const hits = found.term === term.trim() ? found.hits : [];

  return (
    <Form action="/shop" role="search" className="relative w-full" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)} onSubmit={() => setOpen(false)}>
      <Search aria-hidden className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted-foreground" />
      <input type="search" name="q" value={term} maxLength={80} autoComplete="off" aria-label="Search products" placeholder="Search Buyyst"
        onChange={(e) => { setTerm(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        className="h-12 w-full rounded-full border bg-surface pr-4 pl-12 text-base placeholder:text-muted-foreground" />
      {open && hits.length > 0 && (
        <ul className="absolute inset-x-0 top-14 z-50 overflow-hidden rounded-card border bg-surface py-2 shadow-lg">
          {hits.map((hit) => (
            <li key={hit.slug}>
              <Link href={`/product/${hit.slug}`} onClick={() => setOpen(false)} className="block px-4 py-3 hover:bg-muted">{hit.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </Form>
  );
}
