"use client";
import { startTransition, useActionState } from "react";
import type { Result } from "@/features/auth/result";
import { cn } from "@/lib/utils";

/** A plain form whose server action replies with a message. Buttons are disabled while it runs. */
export function ActionForm({ action, children, className }: {
  action: (state: Result | undefined, form: FormData) => Promise<Result>; children: React.ReactNode; className?: string;
}) {
  const [result, run, pending] = useActionState(action, undefined);
  return (
    // Sent by hand, so that what was typed is still there if the server refuses it.
    <form action={run} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
      startTransition(() => run(data));
    }}>
      <fieldset disabled={pending} className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 disabled:opacity-60", className)}>{children}</fieldset>
      {result && <p role={result.ok ? "status" : "alert"} className={cn("mt-2 rounded-control p-3 text-sm", result.ok ? "bg-lime/30" : "bg-destructive/10 text-destructive")}>{result.message}</p>}
    </form>
  );
}
