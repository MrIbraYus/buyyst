import Image from "next/image";
import Link from "next/link";
import { Tag } from "lucide-react";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string; slug: string; icon_url: string | null; image_url: string | null };

/** `iconsOnPhone` shows six pictures to a line on phones, with the names kept for screen readers. */
export function CategoryTiles({ categories, iconsOnPhone = false }: { categories: Category[]; iconsOnPhone?: boolean }) {
  return (
    <ul className={cn("grid gap-2 sm:grid-cols-6 lg:grid-cols-8", iconsOnPhone ? "grid-cols-6" : "grid-cols-4")}>
      {categories.map((c) => {
        const art = c.icon_url ?? c.image_url;
        return (
          <li key={c.id}>
            <Link href={`/shop?category=${c.slug}`} title={c.name}
              className={cn("group flex h-full flex-col items-center justify-center gap-2 rounded-card border bg-surface px-1 py-3 text-center", iconsOnPhone && "max-sm:aspect-square max-sm:p-0")}>
              <span className={cn("grid size-12 place-items-center rounded-full transition-transform dark:bg-lace duration-300 ease-brand group-hover:-translate-y-1 group-hover:-rotate-6 group-active:scale-90", iconsOnPhone && "max-sm:size-10")}>
                {art ? <Image src={art} alt="" width={48} height={48} className={cn("size-12 object-contain dark:size-9", iconsOnPhone && "max-sm:size-8")} /> : <Tag aria-hidden className="size-7 text-heading dark:text-forest" />}
              </span>
              <span className={cn("text-xs leading-tight font-semibold", iconsOnPhone && "max-sm:sr-only")}>{c.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
