"use client";
import Image from "next/image";
import { useState } from "react";

/** A card's second picture. It is downloaded only once a mouse is over the card, so phones never pay for it. */
export function HoverImage({ url, sizes }: { url: string; sizes: string }) {
  const [wanted, setWanted] = useState(false);
  return (
    <span className="absolute inset-0" onPointerEnter={(e) => e.pointerType === "mouse" && setWanted(true)}>
      {wanted && <Image src={url} alt="" fill sizes={sizes} className="animate-fade object-cover opacity-0 transition-opacity duration-200 group-hover:opacity-100" />}
    </span>
  );
}
