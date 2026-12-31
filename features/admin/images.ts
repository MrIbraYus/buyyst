"use server";
import { cloudinary, signature } from "@/lib/media/cloudinary";
import { requirePermission } from "@/lib/security/guard";
import { RESOURCES } from "./resources";

/** Short-lived permission for the browser to send files straight to Cloudinary. The secret stays here. */
export async function signImageUpload(name: string): Promise<{ url: string; fields: Record<string, string> } | { message: string }> {
  const resource = RESOURCES[String(name)];
  if (!resource?.fields?.some((f) => f.type === "image")) throw new Error("Unknown upload");
  await requirePermission(resource.permission, `/${resource.area}/${name}`);
  const config = cloudinary();
  if (!config) return { message: "Image uploads are not set up here: add the Cloudinary keys." };
  const params = { allowed_formats: "jpg,png,webp,avif", folder: `buyyst/${name}`, timestamp: String(Math.floor(Date.now() / 1000)) };
  return { url: `https://api.cloudinary.com/v1_1/${config.cloud}/image/upload`, fields: { ...params, api_key: config.key, signature: signature(params, config.secret) } };
}
