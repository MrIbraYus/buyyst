import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INFO_PAGES } from "@/features/content/pages";
import { getContact, getFulfilment } from "@/features/catalogue/queries";
import { cedis } from "@/lib/format";

const find = (slug: string) => (Object.hasOwn(INFO_PAGES, slug) ? INFO_PAGES[slug] : undefined);

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  return { title: find((await params).slug)?.title ?? "Page not found" };
}

async function Fulfilment() {
  const [{ zones, pickups }, { coverage }] = await Promise.all([getFulfilment(), getContact()]);
  return (
    <>
      {coverage && <p className="mt-6 whitespace-pre-line text-muted-foreground">{coverage}</p>}
      {zones.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Delivery areas</h2>
          <ul className="mt-3 divide-y rounded-card border bg-surface">
            {zones.map((z) => (
              <li key={z.id} className="flex justify-between gap-4 p-4 text-sm">
                <span><strong>{z.name}</strong>, {z.region}{z.estimated_period && <span className="block text-muted-foreground">{z.estimated_period}</span>}</span>
                <span className="shrink-0 font-semibold">{z.fee_minor === null ? "Fee arranged with you" : cedis(z.fee_minor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-8">
        <h2 className="text-lg font-bold">Pickup points</h2>
        {pickups.length === 0 && <p className="mt-2 text-muted-foreground">No pickup points are listed yet.</p>}
        <ul className="mt-3 space-y-3">
          {pickups.map((p) => (
            <li key={p.id} className="rounded-card border bg-surface p-4 text-sm">
              <h3 className="font-bold">{p.name}</h3>
              <p>{p.address}</p>
              <p className="text-muted-foreground">{p.opening_hours}</p>
              <p><a href={`tel:${p.contact_phone}`} className="underline">{p.contact_phone}</a></p>
              {p.instructions && <p className="mt-2 text-muted-foreground">{p.instructions}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default async function Info({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  const page = find(slug);
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-2xl px-4 pt-8">
      <h1 className="text-3xl font-bold text-heading">{page.title}</h1>
      {page.pending && <p className="mt-4 rounded-control bg-muted p-3 text-sm">This policy is not final. It is waiting for the business to approve it.</p>}
      {page.sections.map((s) => (
        <section key={s.heading} className="mt-6">
          <h2 className="text-lg font-bold">{s.heading}</h2>
          <p className="mt-2 text-muted-foreground">{s.body}</p>
        </section>
      ))}
      {slug === "delivery" && <Fulfilment />}
    </article>
  );
}
