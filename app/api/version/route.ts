import { createClient, getUser } from "@/lib/supabase/server";
import {
  jsonOk,
  jsonError,
  unauthorised,
  serverError,
  requiredString,
} from "@/lib/api";

/**
 * CREATOR ONLY. Push a new version of a deliverable.
 *
 * The old latest is demoted before the new one is inserted — the database
 * has a unique partial index allowing one is_latest row per deliverable, so
 * the reverse order would be rejected rather than quietly leaving two.
 *
 * As with /api/upload, the file already landed in Storage via
 * /api/upload-url + a direct browser upload; this route only takes the
 * resulting public URL, never file bytes.
 */
export async function POST(request: Request) {
  try {
    const user = await getUser();
    if (!user) return unauthorised();

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Malformed request.");

    const postId = requiredString(body.postId, 40);
    if (!postId) return jsonError("Which deliverable is this for?");

    const fileUrl = requiredString(body.fileUrl, 2000);
    if (!fileUrl) return jsonError("That upload didn't come through. Try again?");

    const supabase = createClient();

    const { data: post } = await supabase
      .from("posts")
      .select("id, kind, client_id")
      .eq("id", postId)
      .maybeSingle();

    if (!post) return jsonError("That deliverable doesn't exist.", 404);
    if (post.kind !== "deliverable") {
      return jsonError("Only deliverables have versions.");
    }

    const { data: previous } = await supabase
      .from("post_versions")
      .select("version_number")
      .eq("post_id", postId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextNumber = (previous?.version_number ?? 0) + 1;

    await supabase
      .from("post_versions")
      .update({ is_latest: false })
      .eq("post_id", postId)
      .eq("is_latest", true);

    const { data: version, error } = await supabase
      .from("post_versions")
      .insert({
        post_id: postId,
        version_number: nextNumber,
        image_url: fileUrl,
        note: requiredString(body.note, 1000),
        is_latest: true,
      })
      .select()
      .single();

    if (error) return serverError("version insert failed", error);

    // A fresh version resets the review: whatever the client said about the
    // last one, this one has not been looked at yet.
    await supabase
      .from("posts")
      .update({
        status: "ready_for_review",
        status_changed_at: new Date().toISOString(),
      })
      .eq("id", postId);

    return jsonOk({ version });
  } catch (error) {
    return serverError("version threw", error);
  }
}
