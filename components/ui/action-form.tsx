"use client";
import { useActionState, useEffect, useState } from "react";
import { Button } from "./button";

type State = { message?: string };

/** A server-action form with a status line. React resets the fields after a successful submit. */
export function ActionForm({ action, submit, children, className = "grid gap-3", warnUnsaved = false }: {
  action: (state: State, form: FormData) => Promise<State>; submit: string; children: React.ReactNode; className?: string; warnUnsaved?: boolean;
}) {
  const [state, run, pending] = useActionState<State, FormData>(action, {});
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    // In-app links do not fire beforeunload, so ask before following one.
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest("a[href]") && !window.confirm("Leave without saving your changes?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);
  return (
    <form action={run} className={className} onChange={warnUnsaved ? () => setDirty(true) : undefined} onSubmit={() => setDirty(false)}>
      {children}
      <p role="status" className="text-sm font-semibold empty:hidden">{state.message}</p>
      <Button type="submit" disabled={pending} className="w-fit">{pending ? "Please wait…" : submit}</Button>
    </form>
  );
}
