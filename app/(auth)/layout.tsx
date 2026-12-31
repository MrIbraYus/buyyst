import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/navigation/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-5 py-6">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Buyyst home"><Logo className="h-8" /></Link>
        <ThemeToggle />
      </header>
      <main className="grid gap-5">{children}</main>
    </div>
  );
}
