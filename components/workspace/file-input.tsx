"use client";

import { useEffect, useState } from "react";

const VideoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect x="2.5" y="5.5" width="14" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M16.5 10l5-3v10l-5-3" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

/**
 * File picker with an inline preview.
 *
 * The whole control is a visible, labelled drop target rather than a bare
 * `<input type=file>` — and it stays visible in every state, including after
 * a file is chosen, so the creator can swap it without hunting.
 */
export function FileInput({
  name = "file",
  accept = "image/*,video/*",
  label = "Choose an image or video",
  required,
}: {
  name?: string;
  accept?: string;
  label?: string;
  required?: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    // Object URLs are held until revoked; without this every re-pick leaks.
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const isVideo = file?.type.startsWith("video/");

  return (
    <label className="hover-emphasis flex cursor-pointer items-center gap-4 rounded-soft border-hairline border-dashed border-line bg-white p-4">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          className="h-14 w-14 shrink-0 rounded-[10px] object-cover"
        />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] bg-[#f4f2ec] text-lg text-faint">
          {isVideo ? <VideoIcon /> : "+"}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm text-ink">
          {file ? file.name : label}
        </span>
        <span className="mt-0.5 block text-xs text-faint">
          {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : "Up to 150 MB"}
        </span>
      </span>

      <input
        type="file"
        name={name}
        accept={accept}
        required={required}
        className="sr-only"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}
