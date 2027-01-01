import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-4 pt-6">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-12" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-square rounded-card" />)}
      </div>
    </div>
  );
}
