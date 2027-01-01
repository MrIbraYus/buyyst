import Image from "next/image";
import Link from "next/link";
import { Tag } from "lucide-react";

type Category = { id: string; name: string; slug: string; icon_url: string | null; image_url: string | null };

export function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
      {categories.map((c) => {
        const art = c.icon_url ?? c.image_url;
        return (
          <li key={c.id}>
            <Link href={`/shop?category=${c.slug}`} className="group flex h-full flex-col items-center gap-2 rounded-card border bg-surface px-1 py-3 text-center">
              <span className="grid size-12 place-items-center rounded-full transition-transform dark:bg-lace duration-300 ease-brand group-hover:-translate-y-1 group-hover:-rotate-6 group-active:scale-90">
                {art ? <Image src={art} alt="" width={48} height={48} className="size-12 object-contain dark:size-9" /> : <Tag aria-hidden className="size-7 text-heading dark:text-forest" />}
              </span>
              <span className="text-xs leading-tight font-semibold">{c.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
