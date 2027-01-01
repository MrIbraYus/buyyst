import type { MetadataRoute } from "next";
import { listCategories, listProducts } from "@/features/catalogue/queries";
import { INFO_PAGES } from "@/features/content/pages";
import { siteUrl } from "@/lib/env";

// Made when asked for, so that building the shop never depends on the database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([listCategories(), listProducts({}, 10_000)])
    .then(([c, p]) => [c, p.products] as const)
    .catch((error) => { console.error("Sitemap lists no products", error.message); return [[], []] as const; });
  const paths = [
    "/", "/shop", "/categories", "/contact", "/faq",
    ...Object.keys(INFO_PAGES).map((slug) => `/info/${slug}`),
    ...categories.map((c) => `/shop?category=${c.slug}`),
    ...products.map((p) => `/product/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${siteUrl()}${path}` }));
}
