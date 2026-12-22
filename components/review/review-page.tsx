"use client";

import { useState } from "react";
import { avatarColor, getInitials, isVideoUrl, relativeTime } from "@/lib/format";
import {
  ActionError,
  ApproveNoteBar,
  FinishedScreen,
  NoteComposer,
  ReviewShell,
  ReviewerNamePrompt,
  SwipeFrame,
  ThumbStrip,
  UndoBar,
  VersionNotice,
  useReviewerName,
  type ThumbItem,
} from "./shell";
import { addComment, setStatus } from "./api";
import type { Client, Comment, PostStatus, SocialPost } from "@/types/database";

/*
 * Social-mode review: one post at a time, full screen, swipeable via the
 * thumbnail strip. Approve or leave a note, then move straight to the next
 * one awaiting a decision — matching the phone-first Review.dc.html design
 * rather than the scrollable list this page used to be.
 */

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M8 2v8M8 10L5 7M8 10l3-3M3 13h10"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Awaiting-review bucket, same semantics the old list page used. */
const isAwaiting = (status: PostStatus) => status === "pending" || status === "ready_for_review";

type ViewState = "review" | "finished";

export function ReviewPage({
  client,
  posts,
  token,
  creatorName,
}: {
  client: Client;
  posts: SocialPost[];
  token: string;
  creatorName: string;
}) {
  const accent = client.brand_color || "#FF5A3C";
  const { name: reviewerName, setName: setReviewerName, ready: nameReady } = useReviewerName(token);

  const [statuses, setStatuses] = useState<Record<string, PostStatus>>(() =>
    Object.fromEntries(posts.map((p) => [p.id, p.status])),
  );
  const [comments, setComments] = useState<Record<string, Comment[]>>(() =>
    Object.fromEntries(posts.map((p) => [p.id, p.comments])),
  );
  const [versionIndex, setVersionIndex] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      posts.map((p) => [p.id, Math.max(p.versions.findIndex((v) => v.is_latest), 0)]),
    ),
  );

  const firstAwaiting = posts.findIndex((p) => isAwaiting(statuses[p.id]));
  const [currentIndex, setCurrentIndex] = useState(firstAwaiting >= 0 ? firstAwaiting : 0);
  const [view, setView] = useState<ViewState>(firstAwaiting >= 0 ? "review" : "finished");
  const [noting, setNoting] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (posts.length === 0) {
    return (
      <ReviewShell client={client}>
        <div className="rounded-card border-hairline border-line bg-white px-6 py-12 text-center">
          <h1 className="text-2xl">Nothing to review just yet.</h1>
          <p className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-muted">
            When {client.name}&rsquo;s team adds content, it will appear right
            here. This link stays the same, so you can keep it.
          </p>
        </div>
      </ReviewShell>
    );
  }

  const allApproved = posts.every((p) => statuses[p.id] === "approved");

  /** The next item still awaiting a decision, searching forward then
   *  wrapping — a thumbnail jump can leave earlier items unreviewed. */
  function nextAwaitingIndex(after: number) {
    for (let i = 1; i <= posts.length; i++) {
      const idx = (after + i) % posts.length;
      if (isAwaiting(statuses[posts[idx].id])) return idx;
    }
    return -1;
  }

  function advanceFrom(index: number) {
    const next = nextAwaitingIndex(index);
    if (next === -1) {
      setView("finished");
    } else {
      setCurrentIndex(next);
    }
  }

  const post = posts[currentIndex];
  const status = statuses[post.id];
  const postComments = comments[post.id];
  const versions = post.versions;
  const activeIndex = versionIndex[post.id] ?? 0;
  const current = versions[activeIndex];
  const viewingLatest = current ? current.is_latest : true;
  const imageUrl = current?.image_url ?? post.image_url;

  async function handleApprove() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const previous = status;
    setStatuses((prev) => ({ ...prev, [post.id]: "approved" }));

    const result = await setStatus(token, post.id, "approved", reviewerName);
    setBusy(false);

    if (!result.ok) {
      setStatuses((prev) => ({ ...prev, [post.id]: previous }));
      setError(result.error);
      return;
    }
    advanceFrom(currentIndex);
  }

  async function handleUndo() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const previous = status;
    setStatuses((prev) => ({ ...prev, [post.id]: "pending" }));

    const result = await setStatus(token, post.id, "pending", reviewerName);
    setBusy(false);

    if (!result.ok) {
      setStatuses((prev) => ({ ...prev, [post.id]: previous }));
      setError(result.error);
    }
  }

  async function handleSendNote() {
    const body = noteText.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);

    const result = await addComment(token, post.id, body, current?.id, reviewerName);
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setComments((prev) => ({ ...prev, [post.id]: [...prev[post.id], result.data.comment] }));
    if (status !== "approved") setStatuses((prev) => ({ ...prev, [post.id]: "changes" }));
    setNoteText("");
    setNoting(false);
    advanceFrom(currentIndex);
  }

  function openIndex(index: number) {
    setNoting(false);
    setError(null);
    setCurrentIndex(index);
  }

  const thumbs: ThumbItem[] = posts.map((p, i) => {
    const s = statuses[p.id];
    const img = p.versions.find((v) => v.is_latest)?.image_url ?? p.image_url;
    return {
      id: p.id,
      label: `Post ${i + 1} of ${posts.length}${
        s === "approved" ? ", approved" : s === "changes" ? ", note left" : ""
      }`,
      imageUrl: img,
      isVideo: isVideoUrl(img),
      state: i === currentIndex ? "current" : s === "approved" ? "approved" : s === "changes" ? "changes" : "pending",
      onOpen: () => openIndex(i),
    };
  });

  if (view === "finished") {
    return (
      <SwipeFrame sky>
        <FinishedScreen
          allApproved={allApproved}
          creatorName={creatorName}
          onLookAgain={() => {
            setView("review");
            setCurrentIndex(0);
          }}
        />
      </SwipeFrame>
    );
  }

  return (
    <>
      {nameReady && !reviewerName ? (
        <div className="mx-auto w-full max-w-[390px] px-4 pt-4 sm:pt-8">
          <ReviewerNamePrompt clientName={client.name} onSubmit={setReviewerName} />
        </div>
      ) : null}

      <SwipeFrame>
        <div className="flex h-full flex-col px-4 pb-5 pt-6">
          <header className="flex items-center justify-between gap-3 px-1">
            <div className="min-w-0">
              <h1
                className="m-0 line-clamp-2 text-[22px] font-bold leading-[1.15] tracking-[-0.03em]"
                style={{ fontFamily: "'Funnel Display', sans-serif" }}
              >
                {client.name}
              </h1>
              <p className="m-0 mt-1 text-[15px] text-[#44597A]">From {creatorName}</p>
            </div>
            <ThumbStrip items={thumbs} />
          </header>

          <div className="relative mt-[18px] min-h-0 flex-1">
            {imageUrl ? (
              isVideoUrl(imageUrl) ? (
                <video
                  key={post.id + (current?.id ?? "")}
                  src={imageUrl}
                  controls
                  playsInline
                  className="block h-full w-full rounded-[28px] bg-black object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={post.id + (current?.id ?? "")}
                  src={imageUrl}
                  alt=""
                  className="block h-full w-full rounded-[28px] object-cover"
                />
              )
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-[28px] bg-[#EDF4FD] text-[14px] text-faint">
                No image yet
              </div>
            )}

            {imageUrl ? (
              <a
                href={imageUrl}
                download
                target="_blank"
                rel="noreferrer"
                aria-label="Download"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(11,35,64,0.55)] text-white backdrop-blur-sm"
              >
                <DownloadIcon />
              </a>
            ) : null}
          </div>

          <div className="pt-4">
            {versions.length > 1 ? (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5 px-1">
                {versions.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVersionIndex((prev) => ({ ...prev, [post.id]: i }))}
                    aria-pressed={i === activeIndex}
                    className="rounded-lg px-2.5 py-1 text-[12px] font-medium transition-all"
                    style={{
                      border: `1.5px solid ${i === activeIndex ? accent : "#DCE6F2"}`,
                      background: i === activeIndex ? accent : "#fff",
                      color: i === activeIndex ? "#fff" : "#566A87",
                    }}
                  >
                    v{v.version_number}
                  </button>
                ))}
              </div>
            ) : null}

            {post.title ? (
              <p className="m-0 px-1 text-[13px] font-medium text-faint">{post.title}</p>
            ) : null}
            <p className="m-0 mt-0.5 px-1 text-[15px] text-[#44597A]">
              {post.scheduled_for || `Added ${relativeTime(post.created_at)}`}
            </p>
            {post.caption ? (
              <p className="m-0 mt-1 min-h-[auto] px-1 text-[16px] leading-[1.45]">{post.caption}</p>
            ) : null}

            {postComments.length > 0 ? (
              <div className="mt-2.5 flex gap-2 px-1">
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-semibold text-white"
                  style={{ background: avatarColor(postComments[postComments.length - 1].author) }}
                >
                  {getInitials(postComments[postComments.length - 1].author)}
                </span>
                <p className="m-0 text-[13.5px] leading-[1.45] text-muted">
                  &ldquo;{postComments[postComments.length - 1].body}&rdquo;
                  {postComments.length > 1 ? (
                    <span className="text-faint"> · {postComments.length} notes</span>
                  ) : null}
                </p>
              </div>
            ) : null}

            <div className="mt-3.5 px-1">
              <ActionError message={error} onDismiss={() => setError(null)} />
            </div>

            <div className="mt-1 px-1">
              {!viewingLatest ? (
                <VersionNotice />
              ) : noting ? (
                <NoteComposer
                  value={noteText}
                  onChange={setNoteText}
                  onCancel={() => {
                    setNoting(false);
                    setNoteText("");
                  }}
                  onSend={handleSendNote}
                  busy={busy}
                />
              ) : status === "approved" || status === "changes" ? (
                <UndoBar
                  label={status === "approved" ? "Approved — undo" : "Undo"}
                  onUndo={handleUndo}
                />
              ) : (
                <ApproveNoteBar accent={accent} onApprove={handleApprove} onNote={() => setNoting(true)} />
              )}
            </div>
          </div>
        </div>
      </SwipeFrame>
    </>
  );
}
