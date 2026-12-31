import Image from "next/image";

/** Uses the supplied artwork: dark wordmark on light surfaces, white wordmark on dark. */
export function Logo({ className = "h-7", onDark = false }: { className?: string; onDark?: boolean }) {
  const common = { width: 600, height: 158, priority: true } as const;
  if (onDark) return <Image {...common} alt="Buyyst" src="/brand/logo-on-dark.png" className={`w-auto ${className}`} />;
  return (
    <>
      <Image {...common} alt="Buyyst" src="/brand/logo-on-light.png" className={`w-auto dark:hidden ${className}`} />
      <Image {...common} alt="Buyyst" src="/brand/logo-on-dark.png" className={`hidden w-auto dark:block ${className}`} />
    </>
  );
}
