"use client";

import { useEffect, useState } from "react";
import { getInitials } from "@/lib/format";
import type { Client } from "@/types/database";

/**
 * Header and page frame shared by both review modes.
 *
 * The client's own branding sits at the top and Signoff's is a single line
 * in the footer — this page belongs to the creator's relationship with their
 * client, not to us.
 */
export function ReviewShell({
  client,
  badge,
  children,
}: {
  client: Client;
  badge?: string | null;
  children: React.ReactNode;
}) {
  const accent = client.brand_color || "#FF5A3C";

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-10 border-b-hairline border-line bg-white px-5">
        <div className="mx-auto flex h-[58px] max-w-[680px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {client.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={client.logo_url}
                alt={client.name}
                className="h-[34px] w-[34px] shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg text-[10px] font-semibold tracking-[.04em] text-white"
                style={{ background: accent }}
              >
                {getInitials(client.name)}
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm font-medium leading-tight text-ink">
                {client.name}
              </div>
              <div className="text-[11px] text-faint">
                {client.mode === "design" ? "Design project" : "Content review"}
              </div>
            </div>
          </div>

          {badge ? (
            <div className="shrink-0 rounded-full border-hairline border-line bg-canvas px-3 py-[5px] text-[11px] text-muted">
              {badge}
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-[680px] px-4 pb-12 pt-7">{children}</main>

      <footer className="pb-8 pt-3 text-center text-[11px] text-[#c8c6be]">
        Powered by Signoff
      </footer>
    </div>
  );
}

/* ── Swipe frame ─────────────────────────────────────────── */

/**
 * The phone-sized card the whole review experience lives in — full-bleed
 * on a real phone, a centred rounded card with its own soft shadow once
 * there's room to spare. `sky` swaps in the gradient background the
 * finished screen uses; the reviewing screen stays plain white.
 */
export function SwipeFrame({
  sky,
  children,
}: {
  sky?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[100dvh] items-stretch justify-center bg-canvas sm:min-h-screen sm:items-center sm:py-10">
      <div
        className="relative flex w-full flex-col overflow-hidden sm:h-[min(844px,calc(100vh-80px))] sm:max-w-[390px] sm:rounded-[36px] sm:border sm:border-line sm:shadow-[0_30px_60px_-30px_rgba(11,35,64,0.35)]"
        style={{
          background: sky
            ? "linear-gradient(180deg, #4F9DF2 0%, #8CC4FA 55%, #E3F1FF 100%)"
            : "#FFFFFF",
          color: sky ? "#FFFFFF" : "#0B2340",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Thumbnail strip ─────────────────────────────────────── */

export type ThumbState = "current" | "pending" | "approved" | "changes" | "locked";

export type ThumbItem = {
  id: string;
  label: string;
  imageUrl: string | null;
  isVideo: boolean;
  state: ThumbState;
  onOpen?: () => void;
};

function ThumbBadge({ state }: { state: ThumbState }) {
  if (state === "approved") {
    return (
      <span className="absolute -bottom-[1px] -right-[1px] flex h-[20px] w-[20px] items-center justify-center rounded-full bg-white">
        <svg aria-hidden="true" width="13" height="11" viewBox="0 0 34 28">
          <path
            d="M3 15C7 16 10 20 12 25C16 14 23 6 32 3"
            fill="none"
            stroke="#FF5A3C"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  if (state === "changes") {
    return (
      <span className="absolute -bottom-[1px] -right-[1px] flex h-[20px] w-[20px] items-center justify-center rounded-full bg-white">
        <span className="h-[9px] w-[9px] rounded-full bg-[#A92B14]" />
      </span>
    );
  }
  if (state === "locked") {
    return (
      <span className="absolute -bottom-[1px] -right-[1px] flex h-[20px] w-[20px] items-center justify-center rounded-full bg-white">
        <svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="none">
          <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" stroke="#8EA3C2" strokeWidth="1.6" />
          <path d="M5.75 7V5.25a2.25 2.25 0 014.5 0V7" stroke="#8EA3C2" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return null;
}

const ThumbPlaceholder = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="#8EA3C2" strokeWidth="1.4" />
    <circle cx="8.5" cy="9.5" r="1.5" stroke="#8EA3C2" strokeWidth="1.4" />
    <path d="M21 15l-5-5-9 9" stroke="#8EA3C2" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function ThumbStrip({ items }: { items: ThumbItem[] }) {
  return (
    <div className="flex max-w-[156px] shrink-0 gap-[2px] overflow-x-auto">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-current={item.state === "current"}
          disabled={!item.onOpen}
          onClick={item.onOpen}
          className="relative h-[52px] w-[48px] shrink-0 border-0 bg-none p-1"
        >
          <span
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-[12px] bg-[#EDF4FD]"
            style={{
              boxShadow: item.state === "current" ? "0 0 0 2px #FFFFFF, 0 0 0 4px #0B2340" : "none",
              opacity: item.state === "locked" ? 0.45 : 1,
            }}
          >
            {item.imageUrl ? (
              item.isVideo ? (
                <video src={item.imageUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
              )
            ) : (
              <ThumbPlaceholder />
            )}
          </span>
          <ThumbBadge state={item.state} />
        </button>
      ))}
    </div>
  );
}

/* ── Action bar ──────────────────────────────────────────── */

/** The default "decide" state: Leave a note / Approve. */
export function ApproveNoteBar({
  onNote,
  onApprove,
  accent,
}: {
  onNote: () => void;
  onApprove: () => void;
  accent: string;
}) {
  return (
    <div className="flex gap-2.5">
      <button
        type="button"
        onClick={onNote}
        className="press min-h-[64px] flex-1 rounded-[22px] border-0 bg-[#E6F1FD] text-[18px] font-semibold text-ink"
      >
        Leave a note
      </button>
      <button
        type="button"
        onClick={onApprove}
        className="press flex-[1.35] rounded-[22px] border-0 text-[20px] font-semibold text-ink"
        style={{ background: accent, minHeight: 64 }}
      >
        Approve
      </button>
    </div>
  );
}

/** A quiet single button for an item already decided. */
export function UndoBar({ label, onUndo }: { label: string; onUndo: () => void }) {
  return (
    <button
      type="button"
      onClick={onUndo}
      className="hover-emphasis w-full rounded-[18px] border-hairline border-line py-3.5 text-[15px] text-muted"
    >
      {label}
    </button>
  );
}

/** Shown instead of the action bar while viewing a past version. */
export function VersionNotice() {
  return (
    <div className="rounded-[18px] bg-[#F8FAFD] px-4 py-3.5 text-[14px] text-muted">
      You&rsquo;re viewing an earlier version. Switch to the latest to decide.
    </div>
  );
}

export function NoteComposer({
  value,
  onChange,
  onCancel,
  onSend,
  busy,
}: {
  value: string;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSend: () => void;
  busy?: boolean;
}) {
  return (
    <div>
      <label htmlFor="note" className="mb-1.5 block px-1 text-[15px] font-semibold">
        What should change?
      </label>
      <textarea
        id="note"
        rows={2}
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full resize-none rounded-[18px] border-2 border-[#8FBCEB] px-3.5 py-3 text-[16px] text-ink outline-none"
      />
      <div className="mt-2.5 flex gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="press min-h-[56px] flex-1 rounded-[20px] border-0 bg-[#E6F1FD] text-[17px] font-semibold text-ink"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSend}
          disabled={!value.trim() || busy}
          className="press flex-[1.35] rounded-[20px] border-0 bg-[#0B2340] text-[17px] font-semibold text-white disabled:opacity-50"
          style={{ minHeight: 56 }}
        >
          {busy ? "Sending…" : "Send note"}
        </button>
      </div>
    </div>
  );
}

/* ── Finished screen ─────────────────────────────────────── */

function FinishedSky({ withNotes }: { withNotes: boolean }) {
  const skyPath = withNotes
    ? "M-20 330C70 330 150 310 200 250C240 200 190 150 160 190C130 235 230 260 334 150"
    : "M40 250C80 258 118 300 138 352C180 240 250 160 334 112";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <filter id="review-puff" x="-40%" y="-60%" width="180%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" seed="8" />
          <feDisplacementMap in="SourceGraphic" scale="60" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="review-vapor" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="10" />
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <g filter="url(#review-puff)" fill="#FFFFFF">
        <ellipse cx="60" cy="800" rx="170" ry="44" />
        <ellipse cx="330" cy="815" rx="190" ry="48" />
        <ellipse cx="350" cy="760" rx="70" ry="40" />
        <ellipse cx="70" cy="90" rx="80" ry="14" opacity="0.7" />
      </g>
      <path
        className="draw"
        filter="url(#review-vapor)"
        d={skyPath}
        pathLength={100}
        style={{ strokeDasharray: "100 100" }}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g
        className="fly"
        style={{ offsetPath: `path('${skyPath}')`, offsetRotate: "auto", offsetDistance: "100%" } as React.CSSProperties}
      >
        <path d="M26 0L-20 -18L-10 0Z" fill="#FF5A3C" />
        <path d="M26 0L-20 18L-10 0Z" fill="#D93E22" />
      </g>
    </svg>
  );
}

export function FinishedScreen({
  allApproved,
  creatorName,
  onLookAgain,
}: {
  allApproved: boolean;
  creatorName: string;
  onLookAgain: () => void;
}) {
  return (
    <div className="relative h-full flex-1">
      <FinishedSky withNotes={!allApproved} />
      <div className="relative flex h-full flex-col justify-end p-7">
        <h1
          role="status"
          className="m-0 text-[clamp(36px,10vw,56px)] font-bold leading-[0.96] tracking-[-0.04em]"
          style={{ fontFamily: "'Funnel Display', sans-serif" }}
        >
          {allApproved ? "All signed off." : "Notes are on their way."}
        </h1>
        <p className="mt-4 text-[17px] sm:text-[19px]">
          {allApproved
            ? `${creatorName} has your approval in writing. You can close this page.`
            : `${creatorName} has your notes. This same link will show the new version.`}
        </p>
        <button
          type="button"
          onClick={onLookAgain}
          className="press mt-6 min-h-[52px] w-fit rounded-[20px] border-0 bg-[#0B2340] px-6 text-[16px] font-semibold text-white"
        >
          Look again
        </button>
      </div>
    </div>
  );
}

/** Inline, dismissable failure notice used by both review pages. */
export function ActionError({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="mb-3 flex items-start justify-between gap-3 rounded-[10px] bg-changes-bg px-3 py-2.5 text-[13px] text-changes-fg"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 font-medium"
      >
        ✕
      </button>
    </div>
  );
}

/* ── Reviewer identity ───────────────────────────────────── */

/**
 * The review page has no login, so there's no account to attach a name
 * to — a reviewer's name is whatever they typed last time, kept in
 * localStorage per review link. Giving one is always optional; skipping
 * it just means approvals and comments fall back to the client's
 * business name, as they always have.
 */
export function useReviewerName(token: string) {
  const key = `signoff-reviewer-name:${token}`;
  const [name, setNameState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setNameState(localStorage.getItem(key));
    } catch {
      // Private browsing, storage disabled, whatever — just means the
      // prompt reappears next visit instead of remembering.
    }
    setReady(true);
  }, [key]);

  function setName(value: string) {
    const trimmed = value.trim();
    try {
      if (trimmed) localStorage.setItem(key, trimmed);
      else localStorage.removeItem(key);
    } catch {
      // Still updates in-memory state below, just for this visit.
    }
    setNameState(trimmed || null);
  }

  return { name, setName, ready };
}

export function ReviewerNamePrompt({
  clientName,
  onSubmit,
}: {
  clientName: string;
  onSubmit: (name: string) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <div
      className="card mb-6 p-5"
      style={{ animation: "slideUp .3s ease" }}
    >
      <p className="mb-1 text-[15px] font-medium text-ink">
        Who&rsquo;s reviewing today?
      </p>
      <p className="mb-3 text-[13px] text-muted">
        So {clientName} knows who said yes to what. Totally optional.
      </p>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit(value)}
          placeholder="Your name"
          aria-label="Your name"
          autoFocus
          className="min-w-0 flex-1 rounded-[10px] border-hairline border-[#d3d1c7] px-3 py-2.5 text-[14px] text-ink outline-none placeholder:text-faint focus:border-ink"
        />
        <button
          type="button"
          onClick={() => onSubmit(value)}
          className="hover-emphasis whitespace-nowrap rounded-[10px] bg-[#0B2340] px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          {value.trim() ? "Continue" : "Skip"}
        </button>
      </div>
    </div>
  );
}
