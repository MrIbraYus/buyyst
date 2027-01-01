"use client";
import { useEffect } from "react";

let arrived = false;

/** Fades in a page reached from inside the shop. The first page is shown at once, so it is not held back. */
export default function Template({ children }: { children: React.ReactNode }) {
  const fade = arrived;
  useEffect(() => { arrived = true; }, []);
  // Opacity only: a transform here would unpin anything fixed to the screen inside the page.
  return <div className={fade ? "animate-fade" : undefined}>{children}</div>;
}
