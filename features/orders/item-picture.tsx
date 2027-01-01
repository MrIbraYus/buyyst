"use client";
import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";

/** The picture saved with an order line, so a customer sees what was bought even after the product changes. */
export function ItemPicture({ url, size = "sm" }: { url: string | null; size?: "sm" | "lg" }) {
  const [broken, setBroken] = useState(false);
  const px = size === "lg" ? 80 : 56;
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-control bg-muted ${size === "lg" ? "size-20" : "size-14"}`}>
      {url && !broken
        // The name is written beside every use, so the picture adds nothing for a screen reader.
        ? <Image src={url} alt="" fill sizes={`${px}px`} className="object-cover" onError={() => setBroken(true)} />
        : <Package aria-hidden className="size-6 text-muted-foreground" />}
    </span>
  );
}
