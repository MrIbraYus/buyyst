import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { ImageField } from "@/components/image-upload";
import { EmptyState } from "@/components/storefront/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { changeBanner, saveBanner } from "@/features/admin/actions";
import { card, control, PageHeader, Pager } from "@/features/admin/list";
import { listAllBanners, paginate } from "@/features/admin/queries";
import { requirePermission } from "@/lib/auth";
import { moment } from "@/lib/format";
import type { Banner } from "@/lib/types";

export const metadata: Metadata = { title: "Banners" };

function Fields({ banner }: { banner?: Banner }) {
  // The stored time without seconds, as the date-and-time box wants it.
  const local = (iso: string | null | undefined) => iso?.slice(0, 16) ?? "";
  return (
    <>
      <label className="grid gap-1 text-sm font-semibold">Title (read aloud to people who cannot see the picture)<input name="title" required maxLength={120} defaultValue={banner?.title} className={control} /></label>
      <label className="grid gap-1 text-sm font-semibold">Link (optional)<input name="link_url" maxLength={500} placeholder="/shop?category=audio" defaultValue={banner?.link_url ?? ""} className={control} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField folder="banners" name="desktop_image_url" idName="desktop_public_id" label="Desktop image (16:9)" url={banner?.desktop_image_url ?? ""} publicId={banner?.desktop_public_id} />
        <ImageField folder="banners" name="mobile_image_url" idName="mobile_public_id" label="Phone image (optional, 4:5)"
          url={banner && banner.mobile_image_url !== banner.desktop_image_url ? banner.mobile_image_url : ""} publicId={banner && banner.mobile_image_url !== banner.desktop_image_url ? banner.mobile_public_id : ""} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">Show from (optional)<input type="datetime-local" name="starts_at" defaultValue={local(banner?.starts_at)} className={control} /></label>
        <label className="grid gap-1 text-sm font-semibold">Show until (optional)<input type="datetime-local" name="ends_at" defaultValue={local(banner?.ends_at)} className={control} /></label>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_active" value="true" defaultChecked={banner?.is_active ?? true} className="size-5 accent-primary" />Active</label>
    </>
  );
}

export default async function Banners({ searchParams }: PageProps<"/admin/banners">) {
  const params = await searchParams;
  const { db } = await requirePermission("banners.manage", "/admin/banners");
  const banners = await listAllBanners(db);
  const now = new Date().toISOString();
  const state = (b: Banner) => (!b.is_active ? "Off" : b.starts_at && b.starts_at > now ? `From ${moment(b.starts_at)}` : b.ends_at && b.ends_at <= now ? "Ended" : "Showing");

  const result = paginate(banners, params.page);

  return (
    <div className="space-y-3">
      <PageHeader title="Homepage banners" description="The pictures at the top of the homepage, in this order." />
      <details className={card}>
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><Plus aria-hidden className="size-5" />Add a banner</summary>
        <ActionForm key={banners.length} action={saveBanner.bind(null, null)} className="mt-3"><Fields /><Button>Add banner</Button></ActionForm>
      </details>
      {!banners.length && <EmptyState title="No banners yet">The homepage shows the welcome panel instead.</EmptyState>}
      <div className="grid items-start gap-3 xl:grid-cols-2">
      {result.items.map((b, n) => {
        const i = result.from - 1 + n;
        return (
        <div key={b.id} className={card}>
          <div className="relative aspect-video max-w-md overflow-hidden rounded-control bg-muted"><Image src={b.desktop_image_url} alt={b.title} fill sizes="448px" className="object-cover" /></div>
          <p className="mt-2 flex flex-wrap items-center gap-2 font-semibold">{b.title}<Badge variant={state(b) === "Showing" ? "available" : "neutral"}>{state(b)}</Badge></p>
          <form action={changeBanner} className="mt-2 flex flex-wrap gap-2">
            <input type="hidden" name="id" value={b.id} />
            <Button variant="outline" name="edit" value="up" disabled={i === 0}><ArrowUp aria-hidden />Move up</Button>
            <Button variant="outline" name="edit" value="down" disabled={i === banners.length - 1}><ArrowDown aria-hidden />Move down</Button>
          </form>
          <details className="mt-2">
            <summary className="flex h-11 cursor-pointer items-center gap-2 text-sm font-semibold"><Pencil aria-hidden className="size-4" />Edit</summary>
            <ActionForm action={saveBanner.bind(null, b.id)}><Fields banner={b} /><Button>Save banner</Button></ActionForm>
          </details>
          <details>
            <summary className="flex h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-destructive"><Trash2 aria-hidden className="size-4" />Delete</summary>
            <form action={changeBanner}><input type="hidden" name="id" value={b.id} /><Button variant="destructive" name="edit" value="delete">Yes, delete this banner</Button></form>
          </details>
        </div>
        );
      })}
      </div>
      <Pager base="/admin/banners" params={params} {...result} />
    </div>
  );
}
