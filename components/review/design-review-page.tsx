"use client";

import { useRef, useState } from "react";
import { avatarColor, getInitials, isVideoUrl } from "@/lib/format";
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
import { ProgressTracker } from "@/components/tracker/progress-tracker";
import { addComment, setStatus, uploadAsset } from "./api";
import type { Client, ClientAsset, Comment, Deliverable, PostStatus } from "@/types/database";

/*
 * Design-mode review: the same one-at-a-time swipe flow as social posts,
 * for every unlocked deliverable. Two things the phone mockup never showed
 * ride alongside it rather than inside it, since neither fits a single
 * image-plus-two-buttons screen: asset requests (the client uploads files
 * back) and the project's stage tracker. Locked deliverables show up in the
 * thumbnail strip, greyed out, so the shape of the whole project stays
 * visible — they just aren't part of the swipeable queue.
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

const UploadIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 15V4M12 4L7 9M12 4l5 5M4 17v2a1 1 0 001 1h14a1 1 0 001-1v-2"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
    <path d="M3 8.5L6.5 12L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const isAwaiting = (status: PostStatus) => status === "pending" || status === "ready_for_review";

/* ── Asset request (unchanged interaction, restyled) ─────── */

function AssetRequestCard({
  request,
  token,
  accent,
}: {
  request: Deliverable;
  token: string;
  accent: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploaded, setUploaded] = useState<ClientAsset[]>(request.assets);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files?.length || busy) return;

    setBusy(true);
    setError(null);

    // Sequential rather than parallel: these are phone uploads on whatever
    // connection the client happens to be on, and one at a time fails more
    // legibly than five at once.
    for (const file of Array.from(files)) {
      const result = await uploadAsset(token, request.id, file);
      if (!result.ok) {
        setError(result.error);
        break;
      }
      setUploaded((prev) => [result.data.asset, ...prev]);
    }

    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="overflow-hidden rounded-[22px] border-hairline border-line bg-white">
      <div className="px-5 py-4">
        <div className="mb-1.5 flex items-center gap-2">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E6F1FD]"
            style={{ color: accent }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 2v8M8 10L5 7M8 10l3-3M3 12h10"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="text-[15px] font-medium text-ink">
            {request.title ?? "We need something from you"}
          </div>
        </div>

        {request.caption ? (
          <p className="mb-3.5 text-[13px] leading-[1.55] text-muted">{request.caption}</p>
        ) : null}

        {uploaded.length > 0 ? (
          <div className="mb-3">
            {uploaded.map((file) => (
              <a
                key={file.id}
                href={file.file_url}
                target="_blank"
                rel="noreferrer"
                className="mb-1.5 flex items-center gap-2 rounded-lg border-hairline border-[#FFBCA8] bg-approved-bg px-3 py-2"
              >
                <span className="text-[#FF5A3C]">
                  <CheckIcon />
                </span>
                <span className="min-w-0 truncate text-xs text-approved-fg">
                  {file.file_name ?? "File"}
                </span>
              </a>
            ))}
          </div>
        ) : null}

        <ActionError message={error} onDismiss={() => setError(null)} />

        <label
          className="block cursor-pointer rounded-xl border-[1.5px] border-dashed border-line bg-canvas p-5 text-center transition-colors"
        >
          <span className="mb-1.5 flex justify-center" style={{ color: accent }}>
            <UploadIcon />
          </span>
          <span className="mb-0.5 block text-[13px] font-medium" style={{ color: accent }}>
            {busy ? "Uploading…" : "Tap to upload files"}
          </span>
          <span className="block text-[11px] text-faint">JPG, PNG, PDF, ZIP · up to 4 MB each</span>
          <input
            ref={inputRef}
            type="file"
            multiple
            disabled={busy}
            onChange={(e) => handleFiles(e.target.files)}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */

type ViewState = "review" | "finished";

export function DesignReviewPage({
  client,
  deliverables,
  token,
  creatorName,
}: {
  client: Client;
  deliverables: Deliverable[];
  token: string;
  creatorName: string;
}) {
  const accent = client.brand_color || "#1B5FC4";
  const { name: reviewerName, setName: setReviewerName, ready: nameReady } = useReviewerName(token);

  // The swipeable queue: unlocked deliverables only. Locked deliverables
  // still appear (greyed out) in the thumbnail strip, and asset requests
  // get their own upload cards below — neither fits a single approve/note
  // screen.
  const reviewable = deliverables.filter((d) => d.kind === "deliverable" && !d.locked);
  const lockedDeliverables = deliverables.filter((d) => d.kind === "deliverable" && d.locked);
  const assetRequests = deliverables.filter((d) => d.kind === "asset_request");
  const strippable = deliverables.filter((d) => d.kind === "deliverable");

  const [statuses, setStatuses] = useState<Record<string, PostStatus>>(() =>
    Object.fromEntries(reviewable.map((d) => [d.id, d.status])),
  );
  const [comments, setComments] = useState<Record<string, Comment[]>>(() =>
    Object.fromEntries(reviewable.map((d) => [d.id, d.comments])),
  );
  const [versionIndex, setVersionIndex] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      reviewable.map((d) => [d.id, Math.max(d.versions.findIndex((v) => v.is_latest), 0)]),
    ),
  );

  const firstAwaiting = reviewable.findIndex((d) => isAwaiting(statuses[d.id]));
  const [currentIndex, setCurrentIndex] = useState(firstAwaiting >= 0 ? firstAwaiting : 0);
  const [view, setView] = useState<ViewState>(
    reviewable.length > 0 && firstAwaiting >= 0 ? "review" : "finished",
  );
  const [noting, setNoting] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (deliverables.length === 0) {
    return (
      <ReviewShell client={client}>
        <div className="rounded-card border-hairline border-line bg-white px-6 py-12 text-center">
          <h1 className="text-2xl">Nothing to review just yet.</h1>
          <p className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-muted">
            Work in progress. When the first deliverable is ready it will
            appear here — this link stays the same, so you can keep it.
          </p>
        </div>
      </ReviewShell>
    );
  }

  const allApproved = reviewable.length > 0 && reviewable.every((d) => statuses[d.id] === "approved");

  function nextAwaitingIndex(after: number) {
    for (let i = 1; i <= reviewable.length; i++) {
      const idx = (after + i) % reviewable.length;
      if (isAwaiting(statuses[reviewable[idx].id])) return idx;
    }
    return -1;
  }

  function advanceFrom(index: number) {
    const next = nextAwaitingIndex(index);
    if (next === -1) setView("finished");
    else setCurrentIndex(next);
  }

  /*
   * The tracker reads the same optimistic statuses the swipe view does, so
   * approving a stage moves the timeline immediately rather than waiting
   * for a refresh. status_changed_at is nudged along with it, otherwise a
   * just-approved stage would show the date of its previous status.
   */
  const now = new Date().toISOString();
  const trackerStages = deliverables.map((item) => {
    const local = statuses[item.id];
    return local && local !== item.status ? { ...item, status: local, status_changed_at: now } : item;
  });

  const dueLabel =
    client.target_date &&
    new Date(client.target_date).toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });

  const reviewableIndexById = new Map(reviewable.map((d, i) => [d.id, i]));
  const thumbs: ThumbItem[] = strippable.map((d) => {
    if (d.locked) {
      return {
        id: d.id,
        label: `${d.title ?? "Untitled"}, locked`,
        imageUrl: null,
        isVideo: false,
        state: "locked",
      };
    }
    const s = statuses[d.id];
    const img = d.versions.find((v) => v.is_latest)?.image_url ?? null;
    const idx = reviewableIndexById.get(d.id) ?? 0;
    return {
      id: d.id,
      label: `${d.title ?? "Untitled"}${
        s === "approved" ? ", approved" : s === "changes" ? ", note left" : ""
      }`,
      imageUrl: img,
      isVideo: isVideoUrl(img),
      state: idx === currentIndex ? "current" : s === "approved" ? "approved" : s === "changes" ? "changes" : "pending",
      onOpen: () => openIndex(idx),
    };
  });

  function openIndex(index: number) {
    setNoting(false);
    setError(null);
    setCurrentIndex(index);
  }

  async function handleApprove(item: Deliverable) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const previous = statuses[item.id];
    setStatuses((prev) => ({ ...prev, [item.id]: "approved" }));

    const result = await setStatus(token, item.id, "approved", reviewerName);
    setBusy(false);

    if (!result.ok) {
      setStatuses((prev) => ({ ...prev, [item.id]: previous }));
      setError(result.error);
      return;
    }
    advanceFrom(currentIndex);
  }

  async function handleUndo(item: Deliverable) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const previous = statuses[item.id];
    setStatuses((prev) => ({ ...prev, [item.id]: "pending" }));

    const result = await setStatus(token, item.id, "pending", reviewerName);
    setBusy(false);

    if (!result.ok) {
      setStatuses((prev) => ({ ...prev, [item.id]: previous }));
      setError(result.error);
    }
  }

  async function handleSendNote(item: Deliverable, versionId?: string) {
    const body = noteText.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);

    const result = await addComment(token, item.id, body, versionId, reviewerName);
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setComments((prev) => ({ ...prev, [item.id]: [...prev[item.id], result.data.comment] }));
    if (statuses[item.id] !== "approved") setStatuses((prev) => ({ ...prev, [item.id]: "changes" }));
    setNoteText("");
    setNoting(false);
    advanceFrom(currentIndex);
  }

  const supplementary =
    assetRequests.length > 0 || lockedDeliverables.length > 0 || deliverables.length > 1 ? (
      <div className="mx-auto mt-8 flex w-full max-w-[480px] flex-col gap-6 px-4 pb-10">
        {assetRequests.length > 0 ? (
          <div>
            <h2 className="mb-3 px-1 text-[16px] font-semibold">Also needed from you</h2>
            <div className="flex flex-col gap-3">
              {assetRequests.map((request) => (
                <AssetRequestCard key={request.id} request={request} token={token} accent={accent} />
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <ProgressTracker
            title={client.name}
            stages={trackerStages}
            targetDate={client.target_date}
            accent={accent}
            heading="Where things stand"
          />
        </div>
      </div>
    ) : null;

  if (reviewable.length === 0) {
    // Nothing unlocked to decide on — the tracker and any asset requests
    // still tell the whole story, just without a swipe card to go with it.
    return (
      <>
        <div className="mx-auto w-full max-w-[480px] px-4 pt-8 text-center">
          <h1 className="text-2xl">Nothing to review just yet.</h1>
          <p className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-muted">
            {dueLabel ? `Due ${dueLabel}. ` : ""}When the next stage is ready it will appear here.
          </p>
        </div>
        {supplementary}
      </>
    );
  }

  if (view === "finished") {
    return (
      <>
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
        {supplementary}
      </>
    );
  }

  const item = reviewable[currentIndex];
  const status = statuses[item.id];
  const itemComments = comments[item.id];
  const versions = item.versions;
  const activeIndex = versionIndex[item.id] ?? 0;
  const current = versions[activeIndex];
  const viewingLatest = current ? current.is_latest : true;
  const imageUrl = current?.image_url ?? null;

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
              <p className="m-0 mt-1 text-[15px] text-[#44597A]">
                From {creatorName}
                {dueLabel ? ` · Due ${dueLabel}` : ""}
              </p>
            </div>
            <ThumbStrip items={thumbs} />
          </header>

          <div className="relative mt-[18px] min-h-0 flex-1">
            {versions.length === 0 ? (
              <div className="flex h-full w-full items-center justify-center rounded-[28px] bg-[#EDF4FD] px-6 text-center text-[14px] text-faint">
                Nothing to look at here yet — this one is still being worked on.
              </div>
            ) : imageUrl ? (
              isVideoUrl(imageUrl) ? (
                <video
                  key={item.id + (current?.id ?? "")}
                  src={imageUrl}
                  controls
                  playsInline
                  className="block h-full w-full rounded-[28px] bg-black object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.id + (current?.id ?? "")}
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
                    onClick={() => setVersionIndex((prev) => ({ ...prev, [item.id]: i }))}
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

            <p className="m-0 px-1 text-[13px] font-medium text-faint">{item.title ?? "Untitled"}</p>
            {current?.note ? (
              <p className="m-0 mt-0.5 px-1 text-[15px] text-[#44597A]">{current.note}</p>
            ) : null}
            {item.caption ? (
              <p className="m-0 mt-1 px-1 text-[16px] leading-[1.45]">{item.caption}</p>
            ) : null}

            {itemComments.length > 0 ? (
              <div className="mt-2.5 flex gap-2 px-1">
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-semibold text-white"
                  style={{ background: avatarColor(itemComments[itemComments.length - 1].author) }}
                >
                  {getInitials(itemComments[itemComments.length - 1].author)}
                </span>
                <p className="m-0 text-[13.5px] leading-[1.45] text-muted">
                  &ldquo;{itemComments[itemComments.length - 1].body}&rdquo;
                  {itemComments.length > 1 ? (
                    <span className="text-faint"> · {itemComments.length} notes</span>
                  ) : null}
                </p>
              </div>
            ) : null}

            <div className="mt-3.5 px-1">
              <ActionError message={error} onDismiss={() => setError(null)} />
            </div>

            <div className="mt-1 px-1">
              {versions.length === 0 ? null : !viewingLatest ? (
                <VersionNotice />
              ) : noting ? (
                <NoteComposer
                  value={noteText}
                  onChange={setNoteText}
                  onCancel={() => {
                    setNoting(false);
                    setNoteText("");
                  }}
                  onSend={() => handleSendNote(item, current?.id)}
                  busy={busy}
                />
              ) : status === "approved" || status === "changes" ? (
                <UndoBar
                  label={status === "approved" ? "Approved — undo" : "Undo"}
                  onUndo={() => handleUndo(item)}
                />
              ) : (
                <ApproveNoteBar
                  accent={accent}
                  onApprove={() => handleApprove(item)}
                  onNote={() => setNoting(true)}
                />
              )}
            </div>
          </div>
        </div>
      </SwipeFrame>

      {supplementary}
    </>
  );
}
