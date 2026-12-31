"use client";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utilities/cn";

export function BannerCarousel({ children, intervalMs = 5000 }: { children: React.ReactNode[]; intervalMs?: number }) {
  const [autoplay] = useState(() => Autoplay({ delay: intervalMs, playOnInit: false, stopOnInteraction: false }));
  const [ref, api] = useEmblaCarousel({ loop: true, align: "start" }, [autoplay]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const many = children.length > 1;
  // What the visitor wants, so a resize or rotation (Embla re-initialises) does not silently stop rotation.
  const wanted = useRef(false);

  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    const onPlay = () => setPlaying(true);
    const onStop = () => setPlaying(false);
    const resume = () => { sync(); setPlaying(false); if (wanted.current) api.plugins().autoplay?.play(); };
    api.on("select", sync).on("reInit", resume).on("autoplay:play", onPlay).on("autoplay:stop", onStop);
    // Visitors who prefer reduced motion start paused and can opt in.
    wanted.current = many && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (wanted.current) api.plugins().autoplay?.play();
    return () => { api.off("select", sync).off("reInit", resume).off("autoplay:play", onPlay).off("autoplay:stop", onStop); };
  }, [api, many]);

  const toggle = useCallback(() => {
    const plugin = api?.plugins().autoplay;
    if (!plugin) return;
    wanted.current = !plugin.isPlaying();
    if (wanted.current) plugin.play();
    else plugin.stop();
  }, [api]);

  return (
    <section aria-roledescription="carousel" aria-label="Promotions">
      <div ref={ref} className="overflow-hidden">
        <div className="-ml-3 flex">
          {children.map((slide, i) => (
            <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${children.length}`} className="min-w-0 flex-[0_0_100%] pl-3 lg:flex-[0_0_50%]">
              {slide}
            </div>
          ))}
        </div>
      </div>
      {many && (
        <div className="mt-2 flex items-center justify-center gap-1">
          {children.map((_, i) => (
            <button key={i} type="button" onClick={() => api?.scrollTo(i)} aria-label={`Show promotion ${i + 1}`} aria-current={i === index} className="grid size-8 place-content-center">
              <span className={cn("h-2 rounded-full transition-all", i === index ? "w-6 bg-primary" : "w-2 bg-border")} />
            </button>
          ))}
          <button type="button" onClick={toggle} aria-label={playing ? "Pause promotions" : "Play promotions"} className="ml-2 grid size-8 place-content-center">
            {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          </button>
        </div>
      )}
    </section>
  );
}
