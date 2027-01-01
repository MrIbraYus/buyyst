"use client";
import { usePathname } from "next/navigation";

/** The footer belongs to the home and information pages. Elsewhere only its space is kept, clear of the phone's bottom bar. */
export function FooterGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const shown = ["/", "/categories", "/contact", "/faq"].includes(path) || path.startsWith("/info/");
  return shown ? children : <div aria-hidden className="h-28 md:h-12" />;
}
