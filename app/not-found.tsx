import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Button asChild className="mt-6"><Link href="/">Back to the shop</Link></Button>
      </div>
    </main>
  );
}
