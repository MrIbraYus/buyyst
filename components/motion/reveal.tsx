"use client";
import { useEffect, useRef } from "react";
import { MOTION, reducedMotion } from "@/lib/motion";

/**
 * A section that rises into place the first time it is scrolled to. It is never hidden beforehand,
 * so it reads normally without scripts, and whatever is on screen at load does not move.
 */
export function Reveal({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      el.animate([{ opacity: 0, transform: `translateY(${MOTION.distance}px)` }, { opacity: 1, transform: "none" }], { duration: MOTION.reveal, easing: MOTION.ease });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <section ref={ref} className={className}>{children}</section>;
}
