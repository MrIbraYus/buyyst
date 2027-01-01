"use client";
import { ImagePlus } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { addImage, startUpload } from "@/features/admin/actions";

type Folder = "products" | "categories" | "banners";

/** Sends the file straight from the browser to Cloudinary, using a one-off signature from the server. */
export async function upload(folder: Folder, file: File) {
  if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) throw new Error("Choose an image under 8 MB.");
  const ticket = await startUpload(folder);
  if (!ticket) throw new Error("Image uploads are not set up yet.");
  const body = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) body.append(key, value);
  body.append("file", file);
  const response = await fetch(ticket.url, { method: "POST", body });
  if (!response.ok) throw new Error("The upload failed. Please try again.");
  const result = (await response.json()) as { secure_url: string; public_id: string };
  return { url: result.secure_url, publicId: result.public_id };
}

function useUpload(folder: Folder, done: (url: string, publicId: string) => Promise<void> | void) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const choose = (file?: File) => file && start(async () => {
    setError("");
    try {
      const { url, publicId } = await upload(folder, file);
      await done(url, publicId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed.");
    }
    if (input.current) input.current.value = "";
  });
  return { error, pending, field: <input ref={input} type="file" accept="image/*" disabled={pending} onChange={(e) => choose(e.target.files?.[0])} className="block w-full text-sm file:mr-3 file:h-11 file:rounded-full file:border-0 file:bg-primary file:px-5 file:font-semibold file:text-primary-foreground" /> };
}

const Status = ({ pending, error }: { pending: boolean; error: string }) =>
  pending ? <p role="status" className="text-sm">Uploading…</p> : error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null;

/** Picks one or more pictures from the device and uploads them one after another. */
export function ImagePicker({ onUploaded, disabled }: { onUploaded: (url: string, publicId: string) => Promise<void> | void; disabled?: boolean }) {
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const choose = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    setError("");
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const { url, publicId } = await upload("products", file);
        await onUploaded(url, publicId);
      } catch (e) {
        setError(`${file.name}: ${e instanceof Error ? e.message : "The upload failed."}`);
        break;
      }
    }
    setProgress("");
    input.value = "";
  };
  return (
    <div className="grid gap-2">
      <label className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-input p-4 text-center focus-within:outline-2 focus-within:outline-ring hover:bg-muted ${progress || disabled ? "pointer-events-none opacity-60" : ""}`}>
        <ImagePlus aria-hidden className="size-8 text-muted-foreground" />
        <span className="font-semibold">Choose pictures from your device</span>
        <span className="text-sm text-muted-foreground">You can select several. JPG, PNG or WebP, under 8 MB each.</span>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={!!progress || disabled} onChange={(e) => choose(e.target)} className="sr-only" />
      </label>
      {progress && <p role="status" className="text-sm">{progress}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function ProductImageUpload({ productId }: { productId: string }) {
  return <ImagePicker onUploaded={async (url, publicId) => {
    const result = await addImage(productId, url, publicId);
    if (!result.ok) throw new Error(result.message);
  }} />;
}

/** An image inside a form: uploads, previews, and puts the address in hidden fields for saving. */
export function ImageField({ folder, name, idName, label, url: initial, publicId: initialId = "" }: {
  folder: Folder; name: string; idName?: string; label: string; url: string; publicId?: string;
}) {
  const [image, setImage] = useState({ url: initial, publicId: initialId });
  const { field, pending, error } = useUpload(folder, (url, publicId) => setImage({ url, publicId }));
  return (
    <div className="grid gap-2 text-sm">
      <span className="font-semibold">{label}</span>
      {/* A preview of whatever was just uploaded, at its own shape. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image.url && <img src={image.url} alt="" className="max-h-40 w-full rounded-control border object-contain" />}
      <input type="hidden" name={name} value={image.url} />
      {idName && <input type="hidden" name={idName} value={image.publicId} />}
      <span className="flex items-center gap-2">{field}{image.url && <button type="button" onClick={() => setImage({ url: "", publicId: "" })} className="h-11 shrink-0 px-3 font-semibold text-destructive">Remove</button>}</span>
      <Status pending={pending} error={error} />
    </div>
  );
}
