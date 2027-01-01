"use client";
import { useSyncExternalStore } from "react";

/** Every scripted movement takes its timing from here. CSS timings are the --animate tokens in app/globals.css. */
export const MOTION = { ease: "cubic-bezier(0.22, 1, 0.36, 1)", banner: 5000, reveal: 400, distance: 16, fly: 550, undo: 6000, added: 2000, swipe: 40 };

const QUERY = "(prefers-reduced-motion: reduce)";
export const reducedMotion = () => window.matchMedia(QUERY).matches;

function subscribe(listener: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** True on the server, so nothing moves by itself before the visitor's setting is known. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, reducedMotion, () => true);

/** Sends a dot from the pressed button to whichever cart icon is on screen. Does nothing if none is. */
export function flyToCart(from: Element) {
  if (reducedMotion()) return;
  const to = [...document.querySelectorAll("[data-cart]")].map((el) => el.getBoundingClientRect())
    .find((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight);
  if (!to) return;
  const start = from.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.setAttribute("aria-hidden", "true");
  dot.className = "pointer-events-none fixed top-0 left-0 z-50 size-4 rounded-full bg-tangerine";
  document.body.append(dot);
  const at = (r: DOMRect, scale: number) => ({ transform: `translate(${r.left + r.width / 2 - 8}px, ${r.top + r.height / 2 - 8}px) scale(${scale})` });
  dot.animate([at(start, 1.4), at(to, 0.6)], { duration: MOTION.fly, easing: MOTION.ease }).finished.finally(() => dot.remove());
}
