import { signImageUpload } from "./images";

/** Browser side: sends one file straight to Cloudinary using a signature from the server. */
export async function uploadFile(file: File, resource: string): Promise<{ url: string; publicId: string } | { message: string }> {
  if (file.size > 10_000_000) return { message: `${file.name} is over 10 MB.` };
  const signed = await signImageUpload(resource);
  if ("message" in signed) return signed;
  const body = new FormData();
  for (const [k, v] of Object.entries(signed.fields)) body.set(k, v);
  body.set("file", file);
  const response = await fetch(signed.url, { method: "POST", body });
  if (!response.ok) return { message: `${file.name} could not be uploaded.` };
  const result = (await response.json()) as { secure_url: string; public_id: string };
  return { url: result.secure_url, publicId: result.public_id };
}
