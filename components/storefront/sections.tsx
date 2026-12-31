import { LayoutGrid } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { HomeBanners } from "@/components/banners/home-banners";
import { ProductCard, ProductGrid } from "@/components/products/product-card";
import { listBanners, listCategories, listCollections, listProducts, type Section } from "@/features/catalogue/queries";
import { EmptyState } from "./empty-state";
import { Newsletter } from "./newsletter";

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      {href && <Link href={href} className="text-sm font-semibold underline underline-offset-4">View all</Link>}
    </div>
  );
}

async function Categories({ heading }: Section) {
  const categories = (await listCategories()).filter((c) => !c.parent_id);
  if (!categories.length) return null;
  return (
    <section>
      <Heading title={heading ?? "Shop by category"} href="/categories" />
      <ul className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        {categories.map((c) => (
          <li key={c.id} className="w-20 shrink-0 sm:w-24">
            <Link href={`/category/${c.slug}`} className="grid justify-items-center gap-2 text-center text-xs font-semibold">
              <span className="relative grid size-20 place-content-center overflow-hidden rounded-card border bg-surface sm:size-24">
                {c.image_url ? <Image src={c.image_url} alt="" fill sizes="96px" className="object-cover" /> : <LayoutGrid aria-hidden className="size-6" />}
              </span>
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const BENTO = ["col-span-2 row-span-2 bg-forest text-lace", "bg-lime text-forest", "bg-ice text-forest", "bg-tangerine text-forest", "bg-lace text-forest"];

async function Bento({ heading }: Section) {
  const categories = (await listCategories()).filter((c) => !c.parent_id).slice(0, BENTO.length);
  if (categories.length < 3) return null;
  return (
    <section>
      <Heading title={heading ?? "Explore"} />
      <ul className="grid auto-rows-[8rem] grid-cols-2 gap-3 md:grid-cols-4">
        {categories.map((c, i) => (
          <li key={c.id} className={`rounded-card ${BENTO[i]}`}>
            <Link href={`/category/${c.slug}`} className="flex h-full items-end p-4 font-display text-lg font-bold">{c.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function NewArrivals({ heading }: Section) {
  const { items, failed } = await listProducts({ limit: 10 });
  return (
    <section>
      <Heading title={heading ?? "New arrivals"} href="/shop" />
      {items.length ? (
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto">
          {items.map((p) => <li key={p.id} className="w-40 shrink-0 snap-start sm:w-52"><ProductCard product={p} /></li>)}
        </ul>
      ) : (
        <EmptyState title={failed ? "Products could not be loaded" : "The first products are on their way"}>
          {failed ? "Please refresh in a moment." : "Nothing is listed yet. Subscribe below to hear when the shop fills up."}
        </EmptyState>
      )}
    </section>
  );
}

async function Collections({ heading }: Section) {
  const collections = await listCollections();
  if (!collections.length) return null;
  return (
    <section>
      <Heading title={heading ?? "Collections"} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {collections.map((c) => (
          <li key={c.id} className="border-t-4 border-primary pt-3">
            <h3 className="text-lg font-bold">{c.title}</h3>
            <p className="text-sm text-muted-foreground">{c.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Discover({ heading }: Section) {
  const { items } = await listProducts({ limit: 20 });
  if (!items.length) return null;
  return (
    <section>
      <Heading title={heading ?? "Discover more"} href="/shop" />
      <ProductGrid products={items} />
    </section>
  );
}

async function Banners() {
  return <HomeBanners banners={await listBanners()} />;
}

/** Controlled registry: the database chooses order and visibility, never markup. */
const REGISTRY: Record<string, (section: Section) => React.ReactNode> = {
  banners: () => <Banners />,
  categories: (s) => <Categories {...s} />,
  bento: (s) => <Bento {...s} />,
  "new-arrivals": (s) => <NewArrivals {...s} />,
  collections: (s) => <Collections {...s} />,
  discover: (s) => <Discover {...s} />,
  newsletter: () => <Newsletter />,
};

export function HomepageSections({ sections }: { sections: Section[] }) {
  return sections.map((s) => <div key={s.type} className="empty:hidden">{REGISTRY[s.type]?.(s)}</div>);
}
