import * as React from "react";
import { cn } from "@/lib/utils";

/** 16px text stops iOS zooming the page when the field is focused. */
export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn("h-12 w-full min-w-0 rounded-control border border-input bg-surface px-4 text-base placeholder:text-muted-foreground disabled:opacity-50 aria-invalid:border-destructive", className)}
      {...props}
    />
  );
}
