"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MOTION, reducedMotion, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Banner = { id: string; title: string; desktop_image_url: string; mobile_image_url: string; link_url: string | null };

/** One banner at a time on phones, two side by side from tablet width. */
const perView = (el: HTMLElement) => Math.max(1, Math.round(el.clientWidth / (el.firstElementChild?.clientWidth || el.clientWidth)));
/** The distance from one banner to the next, including the gap. */
const stepOf = (el: HTMLElement) => (el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth) + (parseFloat(getComputedStyle(el).columnGap) || 0);

/** Copies placed at each end, enough for two side by side to move on twice. */
const COPIES = 4;
const wrap = (i: number, n: number) => ((i % n) + n) % n;

/**
 * Uploaded artwork only, with nothing drawn over it. Swiping is the browser's own scroll snapping.
 * It goes round endlessly: each end carries copies of the other, and once the sliding stops on a copy
 * the row jumps, unseen, to the same picture in the middle.
 */
export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLElement>(null);
  const current = useRef(0); // the banner at the left edge, counted without the copies
  const touching = useRef(false);
  const settling = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(1);
  const [seen, setSeen] = useState(true);
  const [looping, setLooping] = useState(false);
  const still = useReducedMotion();
  const count = banners.length;
  const before = looping ? COPIES : 0;
  // Phones get their own artwork, and a taller frame, only when different artwork was uploaded for them.
  const portrait = banners.some((b) => b.mobile_image_url !== b.desktop_image_url);

  // The copies are added once scripts run, so the first paint is simply the first banner.
  useEffect(() => { const frame = requestAnimationFrame(() => setLooping(count > 1)); return () => cancelAnimationFrame(frame); }, [count]);

  const jump = useCallback((to: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: to * stepOf(el), behavior: "instant" });
  }, []);

  useLayoutEffect(() => { jump(current.current + before); }, [before, jump]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() => { setShown(perView(el)); jump(current.current + before); });
    observer.observe(el);
    // Banners wait while they are scrolled out of sight.
    const onScreen = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.5 });
    if (frameRef.current) onScreen.observe(frameRef.current);
    return () => { observer.disconnect(); onScreen.disconnect(); clearTimeout(settling.current); };
  }, [before, jump]);

  /** Runs once the row has come to rest. */
  const settle = useCallback(function rest() {
    const el = track.current;
    if (!el) return;
    if (touching.current) { settling.current = setTimeout(rest, 150); return; }
    const at = Math.round(el.scrollLeft / stepOf(el));
    const real = wrap(at - before, count);
    if (at !== real + before) jump(real + before);
    current.current = real;
    setIndex(real);
  }, [before, count, jump]);

  const move = useCallback((by: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: (Math.round(el.scrollLeft / stepOf(el)) + by) * stepOf(el), behavior: reducedMotion() ? "instant" : "smooth" });
  }, []);

  // Moves on by itself, but waits while it is being touched, hovered or focused, or is out of sight.
  useEffect(() => {
    if (!looping || count <= shown || busy || !seen || still) return;
    const timer = setInterval(() => !document.hidden && move(shown), MOTION.banner);
    return () => clearInterval(timer);
  }, [looping, count, shown, busy, seen, still, index, move]);

  const slide = (banner: Banner, i: number, copy: boolean) => {
    const first = !copy && i === 0;
    const image = { fill: true, sizes: "(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw", priority: first, loading: !first && i < 2 ? ("eager" as const) : undefined };
    const art = portrait ? (
      <>
        <Image {...image} alt={banner.title} src={banner.mobile_image_url} className="object-cover md:hidden" />
        <Image {...image} alt={banner.title} src={banner.desktop_image_url} className="hidden object-cover md:block" />
      </>
    ) : <Image {...image} alt={banner.title} src={banner.desktop_image_url} className="object-cover" />;
    const frame = cn("relative block w-full shrink-0 snap-start overflow-hidden rounded-card bg-muted md:aspect-video md:w-[calc(50%-0.375rem)]", portrait ? "aspect-[4/5]" : "aspect-video");
    // Copies and banners out of view are skipped by the keyboard; copies are also hidden from screen readers.
    const visible = !copy && wrap(i - index, count) < shown;
    const key = copy ? `copy-${i}-${banner.id}` : banner.id;
    return banner.link_url
      ? <Link key={key} href={banner.link_url} className={frame} aria-hidden={copy || undefined} tabIndex={visible ? 0 : -1}>{art}</Link>
      : <div key={key} className={frame} aria-hidden={copy || undefined}>{art}</div>;
  };

  const copies = (from: number) => Array.from({ length: before }, (_, k) => {
    const i = wrap(from + k, count);
    return { banner: banners[i], i, at: k };
  });

  return (
    <section ref={frameRef} aria-roledescription="carousel" aria-label="Promotions"
      onKeyDown={(e) => { if (e.key === "ArrowLeft") move(-1); if (e.key === "ArrowRight") move(1); }}
      onPointerEnter={() => setBusy(true)} onPointerLeave={() => setBusy(false)}
      onTouchStart={() => { touching.current = true; setBusy(true); }} onTouchEnd={() => { touching.current = false; setBusy(false); }}
      onTouchCancel={() => { touching.current = false; setBusy(false); }} onFocus={() => setBusy(true)} onBlur={() => setBusy(false)}>
      <div ref={track} onScroll={() => { clearTimeout(settling.current); settling.current = setTimeout(settle, 150); }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-card [scrollbar-width:none]">
        {copies(-before).map(({ banner, i, at }) => slide(banner, i + count * (at + 1), true))}
        {banners.map((banner, i) => slide(banner, i, false))}
        {copies(0).map(({ banner, i, at }) => slide(banner, i + count * (at + COPIES + 1), true))}
      </div>
    </section>
  );
}
