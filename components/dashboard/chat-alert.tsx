"use client";
import { MessagesSquare } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { waitingChats } from "@/features/admin/chat-count";
import { beep } from "@/lib/utilities/beep";

export function ChatAlert({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  const previous = useRef(initial);
  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const next = await waitingChats().catch(() => previous.current);
      if (next > previous.current) beep();
      previous.current = next;
      setCount(next);
    }, 20_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <Link href="/admin/support?f_status=open" aria-label={`Support chats, ${count} waiting`} className="relative flex size-11 items-center justify-center rounded-control border">
      <MessagesSquare aria-hidden className="size-5" />
      {count > 0 && <span aria-hidden className="absolute -top-1 -right-1 min-w-5 rounded-full bg-danger px-1 text-center text-xs font-bold text-surface">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
