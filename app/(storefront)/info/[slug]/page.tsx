import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpPanel, PageHero, RelatedPages, Route, SellerDetails, Tags } from "@/components/storefront/info";
import { usualFee } from "@/lib/delivery";
import { getBusiness, getFulfilment, getInfoPage } from "@/features/catalogue/queries";
import { cedis } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  const page = await getInfoPage((await params).slug);
  return { title: page?.title ?? "Page not found", description: page?.intro };
}

async function Fulfilment() {
  const [{ zones, pickups, rates }, { coverage }] = await Promise.all([getFulfilment(), getBusiness()]);
  return (
    <>
      {coverage && <p className="mt-6 whitespace-pre-line text-muted-foreground">{coverage}</p>}
      {zones.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Delivery areas</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose your region to see the areas in it.</p>
          {[...new Set(zones.map((z) => z.region))].map((region) => {
            const areas = zones.filter((z) => z.region === region);
            const usual = usualFee(region, rates);
            return (
              <details key={region} className="mt-2 rounded-control border bg-surface">
                <summary className="cursor-pointer p-4 font-semibold">{region} <span className="font-normal text-muted-foreground">({areas.length} {areas.length === 1 ? "area" : "areas"})</span></summary>
                <ul className="divide-y border-t">
                  {areas.map((z) => (
                    <li key={z.id} className="flex justify-between gap-4 p-4 text-sm">
                      <span><strong>{z.name}</strong>{z.free_zone && <span className="block">Free delivery on items marked for it</span>}{z.estimated_period && <span className="block text-muted-foreground">{z.estimated_period}</span>}</span>
                      <span className="shrink-0 font-semibold">{z.fee_minor !== null ? cedis(z.fee_minor) : usual ? `Usually ${cedis(usual[0])} to ${cedis(usual[1])}` : "Fee arranged with you"}</span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </section>
      )}
      {pickups.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Pickup points</h2>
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
      )}
    </>
  );
}

async function ReturnsEmail() {
  const { returns_email } = await getBusiness();
  return returns_email ? <p className="mt-8 rounded-card border bg-surface p-5 text-sm">To start a return, you can also email <a href={`mailto:${returns_email}`} className="font-semibold break-all underline underline-offset-4">{returns_email}</a> with your order number.</p> : null;
}

export default async function Info({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  const page = await getInfoPage(slug);
  // Pickup steps are shown only while there is somewhere to collect from.
  if (!page) notFound();
  const steps = slug === "delivery" && !(await getFulfilment()).pickups.length ? undefined : page.steps;
  return (
    <article className="mx-auto max-w-5xl px-4 pt-4">
      <PageHero label={page.label} title={page.title} intro={page.intro} note={`Last updated ${page.updated}`} />
      {page.facts && <Tags facts={page.facts} />}
      {steps && <Route title={page.stepsTitle!} steps={steps} />}
      <div className="mt-12 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-12">
        <nav aria-label="On this page" className="mb-8 lg:mb-0">
          <div className="rounded-card border bg-surface p-4 lg:sticky lg:top-24">
            <h2 className="text-sm font-bold text-muted-foreground">On this page</h2>
            <ol className="mt-2 text-sm">
              {page.sections.map((s, i) => <li key={s.heading}><a href={`#part-${i + 1}`} className="block py-1.5 underline-offset-4 hover:underline">{s.heading}</a></li>)}
            </ol>
          </div>
        </nav>
        <div className="max-w-2xl">
          {page.sections.map((s, i) => (
            <section key={s.heading} id={`part-${i + 1}`} className="scroll-mt-24 border-t py-6 first:border-t-0 first:pt-0">
              <h2 className="flex items-baseline gap-3 text-xl font-bold text-heading">
                <span aria-hidden className="rounded-full bg-lime px-2.5 text-sm text-forest">{i + 1}</span>{s.heading}
              </h2>
              {s.body?.map((text) => <p key={text} className="mt-3 leading-relaxed text-foreground/85">{text}</p>)}
              {s.list && (
                <ul className="mt-3 space-y-2">
                  {s.list.map((item) => <li key={item} className="flex gap-3 leading-relaxed text-foreground/85"><span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-tangerine" />{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
      {slug === "delivery" && <Fulfilment />}
      {slug === "returns" && <ReturnsEmail />}
      {["about", "terms", "privacy"].includes(slug) && <SellerDetails />}
      <HelpPanel />
      <RelatedPages slugs={page.related} />
    </article>
  );
}
