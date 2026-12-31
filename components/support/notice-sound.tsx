"use client";
import { useEffect, useRef } from "react";
import { beep } from "@/lib/utilities/beep";

/** Beeps when the unread count rises while the page is open. Never on first load. */
export function NoticeSound({ unread }: { unread: number }) {
  const previous = useRef(unread);
  useEffect(() => {
    if (unread > previous.current) beep();
    previous.current = unread;
  }, [unread]);
  return null;
}
