import "server-only";
import { createHash } from "node:crypto";

function env() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  return cloud && key && secret ? { cloud, key, secret } : null;
}

const sign = (params: Record<string, string>, secret: string) =>
  createHash("sha1").update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + secret).digest("hex");

export type UploadTicket = { url: string; fields: Record<string, string> };

/** Lets one browser upload one image straight to Cloudinary, without ever seeing the secret. */
export function uploadTicket(folder: string): UploadTicket | null {
  const found = env();
  if (!found) return null;
  const params = { folder: `buyyst/${folder}`, allowed_formats: "jpg,jpeg,png,webp,avif", timestamp: String(Math.floor(Date.now() / 1000)) };
  return { url: `https://api.cloudinary.com/v1_1/${found.cloud}/image/upload`, fields: { ...params, api_key: found.key, signature: sign(params, found.secret) } };
}

/** Only pictures from this shop's own Cloudinary folder (or shipped with the site) may be stored. */
export function ownImage(url: string) {
  const found = env();
  return url.startsWith("/banners/") || (!!found && url.startsWith(`https://res.cloudinary.com/${found.cloud}/image/upload/`) && url.includes("/buyyst/"));
}

export async function destroyImage(publicId: string) {
  const found = env();
  if (!found || !publicId.startsWith("buyyst/")) return;
  const params = { public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: found.key, signature: sign(params, found.secret) });
  await fetch(`https://api.cloudinary.com/v1_1/${found.cloud}/image/destroy`, { method: "POST", body, signal: AbortSignal.timeout(10_000) }).catch(() => {});
}
