import "server-only";
import { createHash } from "node:crypto";

/** Cloudinary signed upload: SHA-1 of the sorted parameters followed by the API secret. */
export const signature = (params: Record<string, string>, secret: string) =>
  createHash("sha1").update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + secret).digest("hex");

export function cloudinary() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
  return cloud && key && secret ? { cloud, key, secret } : null;
}
