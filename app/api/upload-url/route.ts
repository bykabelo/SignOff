import { createClient, getUser } from "@/lib/supabase/server";
import {
  jsonOk,
  jsonError,
  unauthorised,
  serverError,
  requiredString,
} from "@/lib/api";
import {
  CREATOR_UPLOAD_TYPES,
  MAX_DIRECT_UPLOAD_BYTES,
  storageKey,
} from "@/lib/uploads";

/**
 * CREATOR ONLY. Step 1 of a creator upload.
 *
 * Mints a signed Supabase Storage upload slot so the file's bytes travel
 * straight from the browser to Storage (components/workspace/upload.ts)
 * instead of through this — or any — serverless function. That's the only
 * way past Vercel's ~4.5 MB request body cap, which a reel clears easily
 * and even a decent-resolution image can brush up against.
 */
export async function POST(request: Request) {
  try {
    const user = await getUser();
    if (!user) return unauthorised();

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Malformed request.");

    const clientId = requiredString(body.clientId, 40);
    if (!clientId) return jsonError("Which client is this for?");

    const filename = requiredString(body.filename, 255) ?? "file";
    const contentType = requiredString(body.contentType, 100);
    if (!contentType || !CREATOR_UPLOAD_TYPES.includes(contentType)) {
      return jsonError(`${contentType || "That file type"} isn't supported.`);
    }

    // The byte count is whatever the browser reports — not re-verified once
    // the upload lands, since the signed URL is single-use and short-lived.
    // This is an early, friendly rejection, not the enforcement boundary.
    const size = typeof body.size === "number" ? body.size : null;
    if (size !== null && (size <= 0 || size > MAX_DIRECT_UPLOAD_BYTES)) {
      return jsonError(
        `Files need to be under ${Math.round(MAX_DIRECT_UPLOAD_BYTES / 1024 / 1024)} MB.`,
      );
    }

    const supabase = createClient();

    // RLS means a client that isn't theirs simply isn't found.
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("id", clientId)
      .maybeSingle();
    if (!client) return jsonError("That client doesn't exist.", 404);

    const key = storageKey([user.id, clientId], filename);

    const { data: signed, error } = await supabase.storage
      .from("posts")
      .createSignedUploadUrl(key);

    if (error || !signed) return serverError("signed upload url failed", error);

    const {
      data: { publicUrl },
    } = supabase.storage.from("posts").getPublicUrl(key);

    return jsonOk({ path: signed.path, token: signed.token, publicUrl });
  } catch (error) {
    return serverError("upload-url threw", error);
  }
}
