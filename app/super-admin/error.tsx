"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p>This page could not be loaded. Nothing was changed by loading it.</p>
      <button type="button" onClick={reset} className="min-h-11 rounded-control border bg-surface px-4 font-semibold">Try again</button>
    </div>
  );
}
