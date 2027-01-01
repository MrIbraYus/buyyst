import type { MetadataRoute } from "next";
import { BUSINESS } from "@/lib/business";

/** Lets a phone add the shop to its home screen and open it without the browser's bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BUSINESS.name, short_name: BUSINESS.name, description: "Shop available and pre-order products across Ghana.",
    id: "/", start_url: "/", display: "standalone", orientation: "portrait", background_color: "#fcfbf7", theme_color: "#fcfbf7",
    // Full squares with the mark well inside, so a phone can round or circle them without cutting it.
    icons: [192, 512].flatMap((size) => (["any", "maskable"] as const).map((purpose) => ({ src: `/brand/app-icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose }))),
  };
}
