import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/storefront/empty-state";
import { UNWRITTEN_PAGES } from "@/config/pages";
import { serverClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: UNWRITTEN_PAGES[(await params).slug] };
}

/** Text comes from Super Admin → Settings (key "page.<slug>"), so nothing legal is invented in code. */
export default async function InfoPage({ params }: Props) {
  const { slug } = await params;
  const title = UNWRITTEN_PAGES[slug];
  if (!title) notFound();
  const supabase = await serverClient();
  const { data } = supabase ? await supabase.from("platform_settings").select("value").eq("key", `page.${slug}`).eq("is_public", true).maybeSingle() : { data: null };
  const text = typeof data?.value === "string" ? data.value : null;
  if (!text) return <EmptyState as="h1" title={title}>This page has not been published yet.</EmptyState>;
  return (
    <article className="mx-auto grid w-full max-w-2xl gap-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="whitespace-pre-line">{text}</p>
    </article>
  );
}
