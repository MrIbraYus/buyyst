import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-8 w-40" /><Skeleton className="h-28" /><Skeleton className="h-28" />
    </div>
  );
}
