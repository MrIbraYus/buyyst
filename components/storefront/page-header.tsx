import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** The banner at the top of a customer page: an icon, the title and one line under it. */
export function PageHeader({ icon: Icon, title, text, className, children }: {
  icon: LucideIcon; title: React.ReactNode; text?: React.ReactNode; className?: string; children?: React.ReactNode;
}) {
  return (
    <header className={cn("relative mb-5 animate-rise overflow-hidden rounded-card bg-forest p-5 text-lace md:p-7", className)}>
      {/* Decoration only. */}
      <span aria-hidden className="absolute -top-10 -right-8 size-36 rounded-full bg-lime/15" />
      <span aria-hidden className="absolute right-20 -bottom-12 size-24 rounded-full bg-lime/10" />
      <span aria-hidden className="absolute top-4 right-10 size-3 rounded-full bg-tangerine" />
      <div className="relative flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-lime text-forest">
          <Icon aria-hidden className="size-7" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words md:text-3xl">{title}</h1>
          {text && <p className="text-sm text-lace/90">{text}</p>}
        </div>
      </div>
      {children && <div className="relative mt-4">{children}</div>}
    </header>
  );
}
