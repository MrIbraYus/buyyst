export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid animate-pulse gap-3">
      <div className="h-8 w-48 rounded-control bg-muted" />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 rounded-control bg-muted" />)}
    </div>
  );
}
