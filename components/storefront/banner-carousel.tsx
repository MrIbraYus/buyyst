"use client";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Banner = { id: string; title: string; desktop_image_url: string; mobile_image_url: string; link_url: string | null };

/** One banner at a time on phones, two side by side from tablet width. */
const perView = (el: HTMLElement) => Math.max(1, Math.round(el.clientWidth / (el.firstElementChild?.clientWidth || el.clientWidth)));
/** The distance between one page of banners and the next, including the gap. */
const pageWidth = (el: HTMLElement) => el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);

/** Uploaded artwork only, with nothing drawn over it. Swiping is the browser's own scroll snapping. */
export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(1);
  const pages = Math.ceil(banners.length / shown);
  const many = pages > 1;
  // Phones get their own artwork, and a taller frame, only when different artwork was uploaded for them.
  const portrait = banners.some((b) => b.mobile_image_url !== b.desktop_image_url);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setShown(perView(el)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const go = useCallback((to: number) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((to + pages) % pages) * pageWidth(el), behavior: smooth ? "smooth" : "auto" });
  }, [pages]);

  useEffect(() => {
    if (!many || paused || busy || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !document.hidden && go(index + 1), 5000);
    return () => clearInterval(timer);
  }, [many, paused, busy, index, go]);

  const control = "grid size-11 place-items-center rounded-full hover:bg-muted";

  return (
    <section aria-roledescription="carousel" aria-label="Promotions"
      onPointerEnter={() => setBusy(true)} onPointerLeave={() => setBusy(false)} onTouchStart={() => setBusy(true)}
      onTouchEnd={() => setBusy(false)} onFocus={() => setBusy(true)} onBlur={() => setBusy(false)}>
      <div ref={track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / pageWidth(e.currentTarget)))}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-card [scrollbar-width:none]">
        {banners.map((banner, i) => {
          const image = { fill: true, sizes: "(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw", priority: i === 0, loading: i === 1 ? ("eager" as const) : undefined };
          const art = portrait ? (
            <>
              <Image {...image} alt={banner.title} src={banner.mobile_image_url} className="object-cover md:hidden" />
              <Image {...image} alt={banner.title} src={banner.desktop_image_url} className="hidden object-cover md:block" />
            </>
          ) : <Image {...image} alt={banner.title} src={banner.desktop_image_url} className="object-cover" />;
          const frame = cn("relative block w-full shrink-0 snap-start overflow-hidden rounded-card bg-muted md:aspect-video md:w-[calc(50%-0.375rem)]", portrait ? "aspect-[4/5]" : "aspect-video");
          // Banners scrolled out of view are skipped by the keyboard.
          const visible = Math.floor(i / shown) === index;
          return banner.link_url
            ? <Link key={banner.id} href={banner.link_url} className={frame} tabIndex={visible ? 0 : -1}>{art}</Link>
            : <div key={banner.id} className={frame}>{art}</div>;
        })}
      </div>
      {many && (
        <div className="mt-2 flex items-center justify-center gap-1">
          <button type="button" className={control} aria-label="Previous banner" onClick={() => go(index - 1)}><ChevronLeft aria-hidden className="size-5" /></button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={`Show banners, page ${i + 1}`} aria-current={i === index} onClick={() => go(i)} className="grid h-11 min-w-6 place-items-center">
              <span className={cn("block h-2 rounded-full bg-border transition-all duration-300", i === index ? "w-6 bg-primary" : "w-2")} />
            </button>
          ))}
          <button type="button" className={control} aria-label="Next banner" onClick={() => go(index + 1)}><ChevronRight aria-hidden className="size-5" /></button>
          <button type="button" className={control} aria-label={paused ? "Play banners" : "Pause banners"} onClick={() => setPaused(!paused)}>
            {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        </div>
      )}
    </section>
  );
}
