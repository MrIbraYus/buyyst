import { PackageOpen } from "lucide-react";

/** Pass as="h1" when the empty state is the whole page. */
export function EmptyState({ title, children, as: Heading = "h2" }: { title: string; children?: React.ReactNode; as?: "h1" | "h2" }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-card border border-dashed bg-surface px-6 py-12 text-center">
      <PackageOpen aria-hidden className="size-8 text-muted-foreground" />
      <Heading className="text-lg font-bold">{title}</Heading>
      {children && <div className="max-w-sm text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
