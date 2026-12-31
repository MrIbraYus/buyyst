import { MapPin, Navigation } from "lucide-react";

export type Pickup = { id: string; name: string; address: string; region: string; phone?: string | null; hours?: string | null; instructions?: string | null; map_embed_url?: string | null; position?: string | null };
export const PICKUP_FIELDS = "id,name,address,region,phone,hours,instructions,map_embed_url,position";

/** A pickup point's fixed location. The map loads only when the customer opens it. */
export function PickupCard({ place }: { place: Pickup }) {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.position || `${place.address}, ${place.region}, Ghana`)}`;
  return (
    <div className="grid min-w-0 gap-2 rounded-card border bg-surface p-3 text-sm">
      <p className="flex gap-2"><MapPin aria-hidden className="size-5 shrink-0" /><span><strong>{place.name}</strong><br />{place.address}, {place.region}{place.phone ? <><br />{place.phone}</> : null}</span></p>
      {place.hours && <p className="whitespace-pre-line">{place.hours}</p>}
      {place.instructions && <p className="whitespace-pre-line text-muted-foreground">{place.instructions}</p>}
      {place.map_embed_url?.startsWith("https://www.google.com/maps/embed?") && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline">View the location</summary>
          <iframe src={place.map_embed_url} title={`Map of ${place.name}`} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="aspect-[4/3] w-full rounded-control border-0" />
        </details>
      )}
      <a href={directions} target="_blank" rel="noreferrer noopener" className="flex min-h-11 w-fit items-center gap-2 rounded-control border px-4 font-semibold hover:bg-muted"><Navigation aria-hidden className="size-4" />Get directions</a>
    </div>
  );
}
