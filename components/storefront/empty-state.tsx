import { PackageSearch } from "lucide-react";

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed bg-surface px-6 py-12 text-center">
      <PackageSearch aria-hidden className="mx-auto size-10 text-muted-foreground" />
      <p className="mt-3 font-display font-bold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
