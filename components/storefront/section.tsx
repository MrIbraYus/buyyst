import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export function Section({ title, href, className, children }: { title: string; href?: string; className?: string; children: React.ReactNode }) {
  return (
    <Reveal className={cn("mx-auto mt-12 max-w-6xl px-4", className)}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-bold text-heading md:text-2xl">{title}</h2>
        {href && <Link href={href} className="flex shrink-0 items-center gap-1 py-2 text-sm font-semibold text-heading">See all<span className="sr-only"> {title}</span> <ArrowRight aria-hidden className="size-4" /></Link>}
      </div>
      {children}
    </Reveal>
  );
}
