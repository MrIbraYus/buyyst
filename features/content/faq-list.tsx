"use client";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import type { Faq } from "@/lib/types";

const chip = "h-11 shrink-0 rounded-full border border-input px-4 text-sm font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("");
  const words = search.trim().toLowerCase();
  const topics = [...new Set(faqs.map((f) => f.topic))];
  const found = faqs.filter((f) => (!topic || f.topic === topic) && `${f.question} ${f.answer}`.toLowerCase().includes(words));
  return (
    <>
      <label className="relative mt-6 block">
        <Search aria-hidden className="absolute top-4 left-4 size-5 text-muted-foreground" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try “refund” or “pickup”" aria-label="Search questions" className="h-13 w-full rounded-full border border-input bg-surface pr-4 pl-12 text-base" />
      </label>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
        {["", ...topics].map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={chip}>{t || "All"}</button>)}
      </div>
      <p role="status" className="sr-only">{found.length} questions shown</p>
      {found.length === 0 && <p className="mt-8 text-center text-muted-foreground">No question matches that. Ask us directly below.</p>}
      {topics.filter((t) => found.some((f) => f.topic === t)).map((t) => (
        <section key={t} className="mt-8 md:grid md:grid-cols-[12rem_1fr] md:gap-8">
          <h2 className="mb-3 text-lg font-bold text-heading">{t}</h2>
          <div className="space-y-2">
            {found.filter((f) => f.topic === t).map((f) => (
              <details key={f.id} className="group rounded-control border bg-surface open:border-primary">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.question}<Plus aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-45" />
                </summary>
                <p className="px-4 pb-4 whitespace-pre-line text-muted-foreground">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
