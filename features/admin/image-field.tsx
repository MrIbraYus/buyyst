"use client";
import { useState } from "react";
import { uploadFile } from "./upload-file";

/** An image address that can be filled by uploading the artwork. Saved with the rest of the form. */
export function ImageField({ name, label, resource, initial, required }: { name: string; label: string; resource: string; initial: string; required?: boolean }) {
  const [url, setUrl] = useState(initial);
  const [status, setStatus] = useState("");

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setStatus("Uploading…");
    try {
      const result = await uploadFile(file, resource);
      if ("message" in result) return setStatus(result.message);
      setUrl(result.url);
      setStatus("Uploaded. Save to keep it.");
    } catch {
      setStatus("The upload was interrupted. Try again.");
    } finally {
      input.value = "";
    }
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 text-sm">
      <label className="grid gap-1 font-semibold">{label}
        <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} required={required} className="min-h-11 min-w-0 rounded-control border bg-surface px-3 py-2 text-base font-normal" />
      </label>
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label={`Upload ${label}`} onChange={(e) => upload(e.currentTarget)} className="min-h-11 w-full min-w-0" />
      <p role="status">{status}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- preview of an address that is still being typed */}
      {/^(\/(?![/\\])|https:\/\/res\.cloudinary\.com\/)/.test(url) && <img src={url} alt={`Preview of ${label}`} className="max-h-48 w-fit rounded-control border" />}
    </div>
  );
}
