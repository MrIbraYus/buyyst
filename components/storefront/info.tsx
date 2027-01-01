import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBusiness } from "@/features/catalogue/queries";
import { INFO_PAGES } from "@/features/content/pages";
import { BUSINESS } from "@/lib/business";
import { phoneLabel, whatsappLink } from "@/lib/format";

/* The shared look of the information pages: the bag mark, swing tags and a parcel route. */

export function PageHero({ label, title, intro, note }: { label: string; title: string; intro: string; note?: string }) {
  return (
    <header className="relative isolate overflow-hidden rounded-card bg-forest px-6 py-9 text-lace md:px-12 md:py-14">
      <Image src="/brand/mark-on-dark.png" alt="" width={260} height={307} className="pointer-events-none absolute -right-8 -bottom-10 -z-10 w-40 rotate-[-8deg] opacity-20 md:right-6 md:w-64 md:opacity-90" />
      <div className="max-w-xl">
        <p className="inline-block rounded-full bg-lime px-3 py-1 text-xs font-bold tracking-wide text-forest uppercase">{label}</p>
        <h1 className="mt-4 text-3xl font-bold md:text-5xl">{title}</h1>
        <p className="mt-3 text-base text-lace/90 md:text-lg">{intro}</p>
        {note && <p className="mt-5 text-xs text-lace/70">{note}</p>}
      </div>
    </header>
  );
}

const TAG_COLOURS = ["bg-lime", "bg-ice", "bg-tangerine", "bg-lace"];

/** Key figures, cut like the swing tags on goods in a shop. */
export function Tags({ facts }: { facts: { value: string; text: string }[] }) {
  return (
    <ul aria-label="At a glance" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
      {facts.map((f, i) => (
        <li key={f.text} className={`relative py-4 pr-5 pl-12 text-forest [clip-path:polygon(22px_0,100%_0,100%_100%,22px_100%,0_50%)] ${TAG_COLOURS[i % TAG_COLOURS.length]}`}>
          <span aria-hidden className="absolute top-1/2 left-5 size-3 -translate-y-1/2 rounded-full bg-background" />
          <strong className="block font-display text-2xl">{f.value}</strong>
          <span className="text-sm">{f.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Numbered stops joined by a dashed route: down the page on a phone, across it on a wide screen. */
export function Route({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold text-heading md:text-2xl">{title}</h2>
      <ol className="mt-5 grid md:grid-cols-4 md:gap-4">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0 md:block md:pb-0">
            {i < steps.length - 1 && <span aria-hidden className="absolute top-11 bottom-0 left-[21px] border-l-2 border-dashed border-input md:top-[21px] md:right-[-1rem] md:bottom-auto md:left-11 md:border-t-2 md:border-l-0" />}
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span>
            <div className="md:mt-3">
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Who the customer is dealing with. Only what has been entered and published is listed. */
export async function SellerDetails() {
  const { address, map_url, digital_address, legal } = await getBusiness();
  const rows: [string, string][] = [["Seller", BUSINESS.name], ...legal, ...([["Business address", address], ["GhanaPost GPS", digital_address]] as [string, string][]).filter(([, v]) => v)];
  return (
    <section className="mt-8 rounded-card border bg-surface p-5">
      <h2 className="text-lg font-bold text-heading">Who you are dealing with</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
        {rows.map(([label, value]) => <Fragment key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd></Fragment>)}
      </dl>
      {map_url && <a href={map_url} target="_blank" rel="noreferrer" className="mt-3 inline-block py-2 text-sm font-semibold underline underline-offset-4">View on Google Maps</a>}
    </section>
  );
}

export async function HelpPanel() {
  const contact = await getBusiness();
  return (
    <aside className="mt-14 rounded-card bg-muted p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
      <div>
        <h2 className="text-xl font-bold text-heading">Still need help?</h2>
        <p className="mt-2 text-sm text-muted-foreground">Send your order number, the item name and what you would like us to do.</p>
        <p className="mt-2 flex items-center gap-2 text-sm font-semibold"><ShieldCheck aria-hidden className="size-5 shrink-0 text-heading" />Never send a PIN or one-time code.</p>
      </div>
      <div className="mt-5 flex shrink-0 flex-col gap-3 sm:flex-row md:mt-0">
        <Button asChild size="lg"><a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp us</a></Button>
        <Button asChild size="lg" variant="outline"><a href={`tel:${contact.phone}`}><Phone /> {phoneLabel(contact.phone)}</a></Button>
      </div>
    </aside>
  );
}

export function RelatedPages({ slugs, title = "Read next" }: { slugs: string[]; title?: string }) {
  return (
    <nav aria-label={title} className="mt-12">
      <h2 className="text-lg font-bold text-heading">{title}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {slugs.map((slug) => (
          <li key={slug}>
            <Link href={`/info/${slug}`} className="group flex h-full items-center justify-between gap-3 rounded-card border bg-surface p-4 hover:bg-muted">
              <span><strong className="block font-display">{INFO_PAGES[slug].title}</strong><span className="text-sm text-muted-foreground">{INFO_PAGES[slug].label}</span></span>
              <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
