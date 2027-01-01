import type { MetadataRoute } from "next";
import { BUSINESS } from "@/lib/business";

/** Lets a phone add the shop to its home screen and open it without the browser's bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BUSINESS.name, short_name: BUSINESS.name, description: "Shop available and pre-order products across Ghana.",
    id: "/", start_url: "/", display: "standalone", orientation: "portrait", background_color: "#fcfbf7", theme_color: "#fcfbf7",
    icons: [
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
  };
}
