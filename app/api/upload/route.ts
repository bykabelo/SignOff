import { createClient, getUser } from "@/lib/supabase/server";
import {
  jsonOk,
  jsonError,
  unauthorised,
  serverError,
  requiredString,
} from "@/lib/api";

/**
 * CREATOR ONLY. Add a social post, or a deliverable with its first version.
 *
 * Both live in `posts`; `kind` decides which. Both also get a v1 row in
 * post_versions now — a social post keeps image_url in sync with its
 * latest version too (unlike a deliverable, which only ever renders from
 * versions), so every existing place that reads a post's image directly
 * keeps working for posts with no pushed versions yet.
 *
 * The file itself already landed in Storage via /api/upload-url and a
 * direct browser upload (components/workspace/upload.ts) — this route only
 * ever receives the resulting public URL, never file bytes.
 */
export async function POST(request: Request) {
  try {
    const user = await getUser();
    if (!user) return unauthorised();

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Malformed request.");

    const clientId = requiredString(body.clientId, 40);
    if (!clientId) return jsonError("Which client is this for?");

    const kind = body.kind === "deliverable" ? "deliverable" : "post";

    const fileUrl = requiredString(body.fileUrl, 2000);
    if (!fileUrl) return jsonError("That upload didn't come through. Try again?");

    const supabase = createClient();

    // RLS means a client that isn't theirs simply isn't found.
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("id", clientId)
      .maybeSingle();
    if (!client) return jsonError("That client doesn't exist.", 404);

    const title = requiredString(body.title, 160);
    if (kind === "deliverable" && !title) {
      return jsonError("Give this deliverable a name.");
    }

    const { data: post, error } = await supabase
      .from("posts")
      .insert({
        client_id: clientId,
        kind,
        title,
        caption: requiredString(body.caption, 2200),
        scheduled_for: requiredString(body.scheduledFor, 60),
        // A deliverable renders from its versions, so image_url stays null
        // and there is only one place to look for the current artwork. A
        // social post keeps it, kept in sync with the latest version below.
        image_url: kind === "deliverable" ? null : fileUrl,
        status: kind === "deliverable" ? "ready_for_review" : "pending",
        status_changed_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) return serverError("post insert failed", error);

    const { error: versionError } = await supabase
      .from("post_versions")
      .insert({
        post_id: post.id,
        version_number: 1,
        image_url: fileUrl,
        note: requiredString(body.note, 1000),
        is_latest: true,
      });

    if (versionError) {
      // Leaving a deliverable with no versions would render as an empty
      // card the client can neither see nor act on. A social post could
      // fall back to its own image_url, but a half-written row either way
      // is worse than starting over.
      await supabase.from("posts").delete().eq("id", post.id);
      return serverError("first version insert failed", versionError);
    }

    return jsonOk({ post });
  } catch (error) {
    return serverError("upload threw", error);
  }
}
