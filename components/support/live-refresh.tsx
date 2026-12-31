"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Reloads the server data of a chat every few seconds while the page is on screen. Typed text is kept. */
export function LiveRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
