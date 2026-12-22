"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClientRecord } from "@/lib/client-actions";
import { getInitials, isVideoUrl, relativeTime } from "@/lib/format";
import { accentFor } from "@/lib/status";
import { buildReviewUrl } from "@/lib/review-url";
import { useAbsoluteUrl } from "@/components/ui/use-absolute-url";
import type { ActivityItem, DashboardData, NeedsAttentionItem } from "@/lib/data";
import type { ClientMode } from "@/types/database";

/* ── Icons ───────────────────────────────────────────────── */

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const CheckMark = ({ size = 18, color = "#FF5A3C" }: { size?: number; color?: string }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={(size * 28) / 34}
    viewBox="0 0 34 28"
    style={{ flexShrink: 0 }}
  >
    <path
      d="M3 15C7 16 10 20 12 25C16 14 23 6 32 3"
      fill="none"
      stroke={color}
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AddUserIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FF5A3C" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="19" y1="8" x2="19" y2="14" />
    <line x1="16" y1="11" x2="22" y2="11" />
  </svg>
);

const ImagePlaceholderIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="8.5" cy="9.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M21 15l-5-5-9 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The same soft cloud wash used on the landing page's gradients. */
function Clouds() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 300"
      preserveAspectRatio="xMaxYMax slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.8 }}
    >
      <g filter="blur(12px)" fill="#FFFFFF">
        <ellipse cx="880" cy="280" rx="220" ry="42" />
        <ellipse cx="960" cy="240" rx="110" ry="54" />
      </g>
    </svg>
  );
}

/* ── Hero ────────────────────────────────────────────────── */

function Hero({
  firstName,
  todayLabel,
  headline,
  overdueCount,
  showNewClient,
}: {
  firstName: string;
  todayLabel: string;
  headline: string;
  overdueCount: number;
  showNewClient: () => void;
}) {
  return (
    <section
      className="relative mb-10 overflow-hidden rounded-[28px] sm:mb-12"
      style={{ background: "linear-gradient(180deg, #8FC3F9 0%, #C9E3FD 60%, #F8FAFD 100%)" }}
    >
      <Clouds />
      <div className="relative flex flex-wrap items-end justify-between gap-5 px-6 py-9 sm:px-9 sm:py-11">
        <div className="min-w-0">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[.1em] text-[#0B2340] opacity-60">
            {todayLabel}
          </p>
          <h1
            className="m-0 text-balance"
            style={{
              fontSize: "clamp(28px, 4vw, 42px)",
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            {headline}
          </h1>
          {overdueCount > 0 ? (
            <p className="mt-2.5 text-[13.5px] font-medium text-[#8A3519]">
              {overdueCount} waiting longer than usual.
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={showNewClient}
          className="hover-emphasis flex shrink-0 items-center gap-[7px] whitespace-nowrap rounded-[14px] bg-[#0B2340] px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          <PlusIcon /> New client
        </button>
      </div>
      <p className="relative px-6 pb-7 text-[13px] text-[#0B2340] opacity-60 sm:px-9">
        {firstName ? `Hi ${firstName}.` : null} Here&rsquo;s where everything stands.
      </p>
    </section>
  );
}

/* ── Notes that need you ─────────────────────────────────── */

function NoteCard({ item }: { item: NeedsAttentionItem }) {
  return (
    <div className="flex flex-wrap gap-5 rounded-[22px] border-hairline border-line bg-white p-4">
      {item.imageUrl ? (
        isVideoUrl(item.imageUrl) ? (
          <video
            src={item.imageUrl}
            muted
            playsInline
            preload="metadata"
            className="h-[150px] w-[120px] shrink-0 rounded-[14px] bg-black object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt=""
            className="h-[150px] w-[120px] shrink-0 rounded-[14px] object-cover"
          />
        )
      ) : (
        <div className="flex h-[150px] w-[120px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[14px] bg-[#EDF4FD] text-faint">
          <ImagePlaceholderIcon />
        </div>
      )}

      <div className="flex min-w-[180px] flex-1 flex-col justify-between gap-3 py-0.5">
        <div>
          <p className="m-0 text-[14px] text-muted">
            {item.clientName}, {item.postTitle}
          </p>
          <p className="m-0 mt-1.5 text-[16px] font-medium leading-snug text-ink">
            {item.meta}
          </p>
        </div>
        <Link
          href={`/dashboard/clients/${item.clientId}`}
          className="hover-emphasis inline-flex w-fit items-center rounded-[12px] bg-[#0B2340] px-4 py-2 text-[13px] font-medium text-white"
        >
          Open &amp; upload a fix
        </Link>
      </div>
    </div>
  );
}

function NotesThatNeedYou({ items }: { items: NeedsAttentionItem[] }) {
  if (items.length === 0) {
    return (
      <section className="mb-10 sm:mb-12">
        <h2 className="mb-4 text-[21px] sm:text-[24px]">Notes that need you</h2>
        <div className="card px-5 py-9 text-center text-sm text-faint">
          Nothing waiting on a fix right now.
        </div>
      </section>
    );
  }

  return (
    <section className="mb-10 sm:mb-12">
      <h2 className="mb-4 text-[21px] sm:text-[24px]">Notes that need you</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <NoteCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

/* ── Waiting on clients ──────────────────────────────────── */

export function CompactCopyLink({ url }: { url: string }) {
  const absolute = useAbsoluteUrl(url);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(absolute);
    } catch {
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="hover-emphasis whitespace-nowrap rounded-[10px] bg-[#E6F1FD] px-3 py-2 text-[13px] font-medium text-[#0B2340]"
    >
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

function WaitingOnClients({
  clients,
  appUrl,
}: {
  clients: DashboardData["clients"];
  appUrl: string;
}) {
  const waiting = clients.filter((c) => c.awaiting > 0);

  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-[21px] sm:text-[24px]">Waiting on clients</h2>
        <Link href="/dashboard/clients" className="text-[13.5px] font-medium">
          All clients
        </Link>
      </div>

      {waiting.length === 0 ? (
        <div className="card px-5 py-9 text-center text-sm text-faint">
          Nothing out for review right now.
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse">
            <thead>
              <tr className="border-b-hairline border-line text-left text-[13px] text-muted">
                <th className="px-5 py-3.5 font-medium">Client</th>
                <th className="px-3 py-3.5 font-medium">Sent</th>
                <th className="px-3 py-3.5 font-medium">Approved</th>
                <th className="px-5 py-3.5 text-right font-medium">
                  <span className="sr-only">Link</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {waiting.map((client, i) => (
                <tr
                  key={client.id}
                  className={i < waiting.length - 1 ? "border-b-hairline border-[#f0eeea]" : ""}
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/dashboard/clients/${client.id}`}
                      className="flex items-center gap-3"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-[12px] font-semibold text-white"
                        style={{ background: accentFor(client) }}
                      >
                        {getInitials(client.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14.5px] font-semibold text-ink">
                          {client.name}
                        </span>
                        <span className="block text-[12.5px] text-muted">
                          {client.mode === "design" ? "Design project" : "Social content"}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-4 text-[14px] text-muted">
                    {client.lastActivityAt ? relativeTime(client.lastActivityAt) : "—"}
                  </td>
                  <td className="px-3 py-4 text-[14px] text-ink">
                    {client.approved} of {client.total}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <CompactCopyLink url={buildReviewUrl(client.review_token, appUrl)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ── Just signed off ─────────────────────────────────────── */

function JustSignedOff({ items }: { items: ActivityItem[] }) {
  const approvals = items.filter((item) => item.kind === "approved").slice(0, 6);

  return (
    <section className="min-w-0">
      <h2 className="mb-4 text-[21px] sm:text-[24px]">Just signed off</h2>
      {approvals.length === 0 ? (
        <div className="card px-5 py-9 text-center text-sm text-faint">
          Nothing approved yet.
        </div>
      ) : (
        <ul className="card flex list-none flex-col gap-[18px] p-5">
          {approvals.map((item) => (
            <li key={item.id} className="flex gap-3">
              <CheckMark size={22} />
              <div className="min-w-0">
                <div className="truncate text-[14.5px] font-medium text-ink">
                  <Link href={`/dashboard/clients/${item.clientId}`} className="hover:underline">
                    {item.clientName}, {item.postTitle}
                  </Link>
                </div>
                <div className="text-[13px] text-muted">
                  {item.by || item.clientName}, {relativeTime(item.at)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ── New client ──────────────────────────────────────────── */

export function NewClientModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#FF5A3C");
  const [mode, setMode] = useState<ClientMode>("social");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [atLimit, setAtLimit] = useState(false);

  async function handleCreate() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);

    const result = await createClientRecord({ name, mode, brandColor: color });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      // Hitting the plan ceiling is not a failure to apologise for — it is
      // the moment to offer the upgrade.
      setAtLimit(Boolean(result.atLimit));
      return;
    }

    onClose();
    // Straight into the new workspace — a new client with nothing in it is
    // not somewhere to linger.
    router.push(`/dashboard/clients/${result.client.id}`);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(11,35,64,0.5)] p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="New client"
    >
      <div
        className="w-full max-w-[420px] rounded-[18px] bg-white px-[22px] py-6"
        style={{ animation: "slideUp .25s ease" }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-serif text-base text-ink">New client</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mb-3.5">
          <label className="mb-1.5 block text-xs text-muted">Client name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="e.g. Revhaus Studio"
            autoFocus
            className="w-full rounded-[10px] border-hairline border-[#d3d1c7] px-3 py-2.5 text-sm text-ink outline-none placeholder:text-faint focus:border-ink"
          />
        </div>

        <div className="mb-3.5">
          <span className="mb-1.5 block text-xs text-muted">
            What kind of work?
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: "social", label: "Social content" },
                { value: "design", label: "Design project" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMode(option.value)}
                aria-pressed={mode === option.value}
                className={`rounded-[10px] border-[1.5px] px-3 py-2.5 text-[13px] transition-all ${
                  mode === option.value
                    ? "border-ink font-medium text-ink"
                    : "border-line text-muted"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <label className="mb-1.5 block text-xs text-muted">Brand color</label>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Brand colour"
              className="h-[38px] w-[38px] cursor-pointer rounded-lg border-hairline border-[#d3d1c7] p-[3px]"
            />
            <span className="text-[13px] text-muted">
              Pick a color to match their brand
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className={`mb-3 rounded-[10px] px-3.5 py-2.5 text-[13px] ${
              atLimit
                ? "bg-pending-bg text-pending-fg"
                : "bg-changes-bg text-changes-fg"
            }`}
          >
            {error}
          </div>
        ) : null}

        {atLimit ? (
          <Link
            href="/dashboard/billing"
            className="block w-full rounded-[10px] bg-[#0B2340] py-3 text-center text-sm font-medium text-white"
          >
            See plans
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleCreate}
            disabled={!name.trim() || busy}
            className="w-full rounded-[10px] py-3 text-sm font-medium text-white transition-colors"
            style={{ background: name.trim() && !busy ? "#0B2340" : "#d3d1c7" }}
          >
            {busy ? "Creating…" : "Create client workspace"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div
      className="card mx-auto flex max-w-[560px] flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-16"
      style={{ animation: "slideUp .35s ease .05s both" }}
    >
      <div
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: "rgba(255,90,60,0.12)" }}
      >
        <AddUserIcon />
      </div>
      <h2 className="mb-3 text-[26px] leading-tight sm:text-[28px]">
        Let&rsquo;s add your first client
      </h2>
      <p className="mb-8 max-w-[38ch] text-[14px] leading-relaxed text-muted sm:text-[15px]">
        Create a client workspace, share one review link, and their approvals,
        comments and files start showing up right here.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="hover-emphasis flex items-center gap-2 rounded-soft bg-[#0B2340] px-5 py-3 text-sm font-medium text-white"
      >
        <PlusIcon /> Add your first client
      </button>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */

export function DashboardPage({
  data,
  userName,
  appUrl,
  todayLabel,
}: {
  data: DashboardData;
  userName: string;
  appUrl: string;
  todayLabel: string;
}) {
  const [showNewClient, setShowNewClient] = useState(false);

  const firstName = userName.split(" ")[0] || "";
  const { clients, activity, needsAttention, metrics } = data;

  const notesCount = metrics.needsChanges;
  const reviewsOutCount = clients.filter((c) => c.awaiting > 0).length;

  const headlineParts: string[] = [];
  if (notesCount > 0) {
    headlineParts.push(`${notesCount} note${notesCount === 1 ? "" : "s"} need${notesCount === 1 ? "s" : ""} you`);
  }
  if (reviewsOutCount > 0) {
    headlineParts.push(
      `${reviewsOutCount} review${reviewsOutCount === 1 ? "" : "s"} ${reviewsOutCount === 1 ? "is" : "are"} out`,
    );
  }
  const headline = headlineParts.length
    ? `${headlineParts.join(". ")}.`
    : clients.length === 0
      ? "Let's get your first client set up."
      : "You're all caught up.";

  return (
    <>
      <Hero
        firstName={firstName}
        todayLabel={todayLabel}
        headline={headline}
        overdueCount={metrics.overdueCount}
        showNewClient={() => setShowNewClient(true)}
      />

      {clients.length === 0 ? (
        <EmptyState onAdd={() => setShowNewClient(true)} />
      ) : (
        <>
          <NotesThatNeedYou items={needsAttention.filter((item) => item.kind === "changes")} />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
            <WaitingOnClients clients={clients} appUrl={appUrl} />
            <JustSignedOff items={activity} />
          </div>
        </>
      )}

      {showNewClient ? (
        <NewClientModal onClose={() => setShowNewClient(false)} />
      ) : null}
    </>
  );
}
