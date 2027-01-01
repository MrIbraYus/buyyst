"use client";

/**
 * Every next/image address is made here. Uploaded pictures come straight from Cloudinary's servers, in the format the
 * browser handles best and no wider than the screen needs. The banners shipped with the site have a smaller copy for phones.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://res.cloudinary.com/")) {
    return src.replace("/image/upload/", `/image/upload/f_auto,q_${quality ?? "auto:good"},c_limit,w_${width}/`);
  }
  const file = src.startsWith("/banners/") && width <= 828 ? src.replace(/\.webp$/, "-828.webp") : src;
  return `${file}?w=${width}`;
}
