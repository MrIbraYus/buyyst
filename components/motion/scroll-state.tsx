"use client";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { reducedMotion } from "@/lib/motion";

/** One scroll listener for the shop: tucks the phone header away on the way down and offers a way back up. */
export function ScrollState() {
  const [far, setFar] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setFar(y > window.innerHeight * 2);
      // Small movements are ignored, so a resting thumb does not make the header flicker.
      if (Math.abs(y - last) < 8) return;
      document.documentElement.toggleAttribute("data-compact", y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeAttribute("data-compact");
    };
  }, []);

  if (!far) return null;
  return (
    <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}
      className="fixed right-4 bottom-[calc(9rem+env(safe-area-inset-bottom))] z-30 grid size-12 animate-rise place-items-center rounded-full border bg-surface shadow-lg md:bottom-6">
      <ArrowUp aria-hidden className="size-5" />
    </button>
  );
}
