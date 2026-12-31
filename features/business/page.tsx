import { ChevronDown, CircleHelp, Clock, Info, PackageCheck, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { PAGES, type PageSlug } from "@/config/pages";
import { published, readSettings, type Delivery, type Periods } from "./settings";
import { parsePage, rows, type Block } from "./text";

const ICONS: Record<PageSlug, typeof Info> = { about: Info, shipping: Truck, returns: RotateCcw, "preorder-policy": Clock, faq: CircleHelp };

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => b.type === "p" ? <p key={i}>{b.text}</p>
    : <ul key={i} className="grid list-disc gap-1 pl-5 marker:text-muted-foreground">{b.items.map((item) => <li key={item}>{item}</li>)}</ul>);
}

export function PageHeader({ title, intro, icon: Icon }: { title: string; intro: string; icon: typeof Info }) {
  return (
    <header className="flex items-start gap-4 rounded-card bg-forest p-5 text-lace sm:p-8">
      <span className="grid size-12 shrink-0 place-content-center rounded-control bg-lace/10"><Icon aria-hidden className="size-6" /></span>
      <div className="min-w-0"><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1><p className="mt-1 text-sm sm:text-base">{intro}</p></div>
    </header>
  );
}

export async function PolicyPage({ slug }: { slug: PageSlug }) {
  const page = PAGES[slug];
  const settings = await readSettings([`page.${slug}`, "policy", "delivery"]);
  const own = published<string>(settings, `page.${slug}`);
  const sections = parsePage(own || page.text, published<Periods>(settings, "policy") ?? {});
  const delivery = slug === "shipping" ? published<Delivery>(settings, "delivery") : null;
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-4">
      <PageHeader title={page.title} intro={page.intro} icon={ICONS[slug]} />
      {slug === "shipping" && (delivery ? (
        <section className="grid gap-3 rounded-card border bg-surface p-4 sm:p-6">
          <h2 className="text-lg font-bold">Estimated delivery fees and times</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b">{["Area", "Estimated fee", "Estimated time"].map((h) => <th key={h} scope="col" className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{rows(delivery.estimates).map(([area, fee, time]) => <tr key={area} className="border-b last:border-0"><th scope="row" className="py-2 pr-3 font-medium">{area}</th><td className="py-2 pr-3">{fee}</td><td className="py-2">{time}</td></tr>)}</tbody>
            </table>
          </div>
          {delivery.pickup_hours && <><h3 className="flex items-center gap-2 font-bold"><PackageCheck aria-hidden className="size-5" />Pickup hours</h3><p className="text-sm whitespace-pre-line">{delivery.pickup_hours}</p></>}
        </section>
      ) : <p className="rounded-card border border-dashed p-4 text-sm">Delivery fees, delivery times and pickup hours are being confirmed. Any charge is shown to you before you pay.</p>)}
      {sections.map((s, i) => slug === "faq" && s.heading ? (
        <details key={s.heading} className="group rounded-card border bg-surface">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold">{s.heading}<ChevronDown aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
          <div className="grid gap-2 px-4 pb-4"><Blocks blocks={s.blocks} /></div>
        </details>
      ) : (
        <section key={s.heading ?? i} className="grid gap-2 rounded-card border bg-surface p-4 sm:p-6">
          {s.heading && <h2 className="text-lg font-bold">{s.heading}</h2>}
          <Blocks blocks={s.blocks} />
        </section>
      ))}
      <p className="text-sm">Still need help? <Link href="/contact" className="font-semibold underline">Contact us</Link></p>
    </article>
  );
}
