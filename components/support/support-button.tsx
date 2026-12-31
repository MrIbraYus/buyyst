"use client";
import { ChevronDown, Headset, MessageCircle, MessagesSquare, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type Help = {
  phone: string; whatsapp: string; questions: { q: string; a: string[] }[];
  /** Where "chat" leads for a signed-in customer; null for a visitor. */
  chatHref: string | null; replied: boolean;
};

const row = "flex min-h-12 items-center gap-3 rounded-control border px-3 font-semibold hover:bg-muted";

export function SupportButton(props: Help) {
  // Remounting on navigation closes the panel after following a link inside it.
  return <Panel key={usePathname()} {...props} />;
}

function Panel({ phone, whatsapp, questions, chatHref, replied }: Help) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button popoverTarget="help" aria-label={replied ? "Help and support, new reply" : "Help and support"}
        className="fixed right-4 bottom-24 z-30 flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg lg:bottom-6">
        <Headset aria-hidden className="size-6" />
        {replied && <span aria-hidden className="absolute top-1 right-1 size-3 rounded-full bg-danger" />}
      </button>
      <div id="help" popover="auto" onToggle={(e) => setOpen(e.newState === "open")}
        className="fixed inset-auto right-4 bottom-40 m-0 max-h-[65dvh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-card border bg-surface p-4 text-sm text-foreground shadow-xl lg:bottom-24">
        {open && (
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">How can we help?</h2>
              <button popoverTarget="help" popoverTargetAction="hide" aria-label="Close help" className="flex size-11 items-center justify-center"><X aria-hidden className="size-5" /></button>
            </div>
            <p className="text-muted-foreground">Answers below are available 24/7. Our team replies to messages as soon as they can.</p>
            {chatHref
              ? <Link href={chatHref} className={row}><MessagesSquare aria-hidden className="size-5" />{replied ? "Read our reply" : "Chat with our team"}</Link>
              : <Link href="/login?next=%2Faccount%2Fsupport" className={row}><MessagesSquare aria-hidden className="size-5" />Sign in to chat with our team</Link>}
            {whatsapp && <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Buyyst, I have a question.")}`} target="_blank" rel="noreferrer noopener" className={row}><MessageCircle aria-hidden className="size-5" />WhatsApp us</a>}
            {phone && <a href={`tel:${phone}`} className={row}><Phone aria-hidden className="size-5" />Call {phone}</a>}
            <h3 className="font-bold">Common questions</h3>
            {questions.map(({ q, a }) => (
              <details key={q} className="group rounded-control border">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-medium">{q}<ChevronDown aria-hidden className="size-4 shrink-0 group-open:rotate-180" /></summary>
                <p className="px-3 pb-3">{a.join(" ")}</p>
              </details>
            ))}
            <Link href="/contact" className="font-semibold underline">All contact options</Link>
          </div>
        )}
      </div>
    </>
  );
}
