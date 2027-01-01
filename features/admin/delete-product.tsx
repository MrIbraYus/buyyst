"use client";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { removeProduct } from "./actions";

/** A delete button that asks first. */
export function DeleteProduct({ id, name, compact }: { id: string; name: string; compact?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const confirm = () => start(async () => {
    const result = await removeProduct(id);
    if (!result.ok) return setError(result.message);
    setOpen(false);
    if (!compact) router.push("/admin/products");
  });
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { setOpen(next); setError(""); }}>
      <Dialog.Trigger asChild>
        {compact
          ? <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${name}`} className="text-destructive"><Trash2 aria-hidden /></Button>
          : <Button type="button" variant="outline" className="text-destructive"><Trash2 aria-hidden />Delete</Button>}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-card border bg-surface p-5 shadow-xl">
          <Dialog.Title className="font-display text-lg font-bold break-words">Delete {name}?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">This cannot be undone. If customers have ordered it, it is hidden and kept under Archived instead, so that their orders stay complete.</Dialog.Description>
          {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Dialog.Close asChild><Button type="button" variant="outline">Cancel</Button></Dialog.Close>
            <Button type="button" variant="destructive" disabled={pending} onClick={confirm}>{pending ? "Please wait…" : "Delete"}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
