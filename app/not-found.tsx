import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <span className="mx-auto mb-4 grid size-24 animate-pop place-items-center rounded-full bg-lime text-forest"><Compass aria-hidden className="size-12" /></span>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">That page has moved or never existed.</p>
        <Button asChild className="mt-6"><Link href="/">Back to the shop</Link></Button>
      </div>
    </main>
  );
}
