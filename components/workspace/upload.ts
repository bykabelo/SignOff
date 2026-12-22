"use client";

import { createClient } from "@/lib/supabase/client";

export type ActionResult = { ok: true } | { ok: false; error?: string };

/** POST JSON, normalised to the shape useSubmit expects. */
export async function postJson(url: string, body: unknown): Promise<ActionResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      return { ok: false, error: payload?.error ?? "Something went wrong. Try again?" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your connection?" };
  }
}

export type UploadResult =
  | { ok: true; fileUrl: string }
  | { ok: false; error: string };

/**
 * Two-step creator upload: mint a signed Supabase Storage slot
 * (/api/upload-url), then PUT the file straight there from the browser.
 * Nothing but the resulting public URL ever reaches our own server — the
 * only way a 50 MB reel gets past Vercel's serverless request-body cap,
 * which also makes this the upload path for images now (see
 * lib/uploads.ts for why the old one was capped at 4 MB).
 */
export async function uploadCreatorFile(
  file: File,
  clientId: string,
): Promise<UploadResult> {
  try {
    const urlRes = await fetch("/api/upload-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId,
        filename: file.name,
        contentType: file.type,
        size: file.size,
      }),
    });
    const urlData = await urlRes.json().catch(() => null);
    if (!urlRes.ok || !urlData?.ok) {
      return { ok: false, error: urlData?.error ?? "Couldn't prepare the upload." };
    }

    const supabase = createClient();
    const { error: uploadError } = await supabase.storage
      .from("posts")
      .uploadToSignedUrl(urlData.path, urlData.token, file);

    if (uploadError) {
      return { ok: false, error: "Upload failed. Try a smaller file, or try again?" };
    }

    return { ok: true, fileUrl: urlData.publicUrl };
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your connection?" };
  }
}
