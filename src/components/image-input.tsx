"use client";

import { useState, type ChangeEvent } from "react";

/**
 * ছবি বাছাই করলে ব্রাউজারেই ছোট করে (সর্বোচ্চ maxSize px, JPEG) তারপর আপলোড হয় —
 * এতে ডাটাবেসে কম জায়গা লাগে। PDF হলে যেমন আছে তেমনই যায়।
 */
export function FileInput({
  name,
  accept = "image/*",
  currentUrl,
  maxSize = 1600,
  label,
  removeLabel,
  required = false,
}: {
  name: string;
  accept?: string;
  currentUrl?: string;
  maxSize?: number;
  label?: string;
  removeLabel?: string;
  required?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [info, setInfo] = useState("");
  const isImage = accept.startsWith("image");

  async function onChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    setInfo("");
    if (!file) return setPreview(null);
    if (file.type === "application/pdf" || !file.type.startsWith("image/") || file.type === "image/gif") {
      setPreview(null);
      setInfo(`${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
      if (file.size > 4 * 1024 * 1024) setInfo("⚠️ ফাইল ৪ MB-এর বেশি / File larger than 4 MB");
      return;
    }
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, maxSize / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.82));
      if (blob && blob.size < file.size) {
        const small = new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
        const dt = new DataTransfer();
        dt.items.add(small);
        input.files = dt.files;
        setInfo(`${canvas.width}×${canvas.height}, ${(small.size / 1024).toFixed(0)} KB`);
      }
      setPreview(URL.createObjectURL(input.files![0]));
    } catch {
      setPreview(URL.createObjectURL(file));
    }
  }

  const shown = preview ?? (isImage ? currentUrl : undefined);
  return (
    <div>
      {label && <label className="label">{label}{required ? " *" : ""}</label>}
      <div className="flex items-start gap-3">
        {shown && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover" />
        )}
        {!isImage && currentUrl && !info && (
          <a href={currentUrl} target="_blank" className="link shrink-0 text-xs">📎 PDF</a>
        )}
        <div className="flex-1 space-y-1">
          <input
            type="file"
            name={name}
            accept={accept}
            required={required && !currentUrl}
            onChange={onChange}
            className="block w-full text-xs file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
          />
          {info && <p className="text-xs text-slate-500">{info}</p>}
          {currentUrl && removeLabel && (
            <label className="flex items-center gap-1.5 text-xs text-red-600">
              <input type="checkbox" name={`${name}__remove`} /> {removeLabel}
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
