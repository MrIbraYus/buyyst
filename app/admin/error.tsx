"use client";
import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="rounded-card border bg-surface p-6 text-center">
      <h1 className="text-xl font-bold text-heading">This page could not be loaded</h1>
      <p className="mt-2 mb-4 text-muted-foreground">Nothing was changed. Check your connection and try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
