import { PackageSearch, type LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon = PackageSearch, title, children }: { icon?: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-card border border-dashed bg-surface px-6 py-12 text-center">
      {/* Decoration only. */}
      <span aria-hidden className="absolute -top-8 -left-8 size-24 rounded-full bg-lime/10" />
      <span aria-hidden className="absolute -right-6 -bottom-10 size-28 rounded-full bg-tangerine/10" />
      <span className="relative mx-auto grid size-20 animate-pop place-items-center rounded-full bg-lime/20">
        <span className="grid size-14 place-items-center rounded-full bg-lime text-forest"><Icon aria-hidden className="size-7" /></span>
      </span>
      <p className="relative mt-4 font-display text-lg font-bold">{title}</p>
      {children && <div className="relative mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
