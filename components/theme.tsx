"use client";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reducedMotion } from "@/lib/motion";


/** Follows the device until the visitor chooses. */
export function ThemeToggle() {
  return (
    <Button type="button" variant="ghost" size="icon" aria-label="Switch between light and dark theme"
      onClick={() => {
        const flip = () => {
          const dark = document.documentElement.classList.toggle("dark");
          try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* Private browsing: the choice lasts for this page. */ }
        };
        // A cross-fade where the browser has one. Pictures are the same on both sides, so only the colours appear to move.
        if (document.startViewTransition && !reducedMotion()) document.startViewTransition(flip);
        else flip();
      }}>
      <Sun aria-hidden className="hidden dark:block" />
      <Moon aria-hidden className="dark:hidden" />
    </Button>
  );
}

export function Logo({ width, priority }: { width: number; priority?: boolean }) {
  const height = Math.round((width * 32) / 118);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- two static files swapped by CSS */}
      <img src="/brand/logo-on-light.png" alt="Buyyst home" width={width} height={height} fetchPriority={priority ? "high" : undefined} className="dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-on-dark.png" alt="Buyyst home" width={width} height={height} className="hidden dark:block" />
    </>
  );
}
