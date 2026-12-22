"use client";

import { useState } from "react";
import Link from "next/link";
import { getInitials, relativeTime } from "@/lib/format";
import { accentFor } from "@/lib/status";
import { buildReviewUrl } from "@/lib/review-url";
import { CompactCopyLink, NewClientModal } from "@/components/dashboard/dashboard-page";
import type { ClientSummary } from "@/lib/data";

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

function clientStatus(client: ClientSummary) {
  if (client.total === 0) {
    return { label: "Drafting", bg: "#EDF4FD", fg: "#566A87" };
  }
  if (client.hasOverdue) {
    return { label: "Overdue", bg: "var(--changes-bg)", fg: "var(--changes-fg)" };
  }
  if (client.awaiting === 0) {
    return { label: "All approved", bg: "var(--approved-bg)", fg: "var(--approved-fg)" };
  }
  return { label: "In review", bg: "var(--pending-bg)", fg: "var(--pending-fg)" };
}

function ClientCard({ client, appUrl }: { client: ClientSummary; appUrl: string }) {
  const color = accentFor(client);
  const pct = client.total === 0 ? 0 : Math.round((client.approved / client.total) * 100);
  const modeLabel = client.mode === "design" ? "Design project" : "Social content";
  const status = clientStatus(client);

  return (
    <div className="card p-5">
      <Link href={`/dashboard/clients/${client.id}`} className="block">
        <div className="mb-4 flex items-center gap-3">
          {client.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={client.logo_url}
              alt=""
              className="h-10 w-10 shrink-0 rounded-[12px] object-cover"
            />
          ) : (
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-[15px] font-semibold text-white"
              style={{ background: color }}
            >
              {getInitials(client.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15.5px] font-semibold tracking-[-.01em] text-ink">
              {client.name}
            </div>
            <div className="mt-0.5 truncate text-[12.5px] text-muted">{modeLabel}</div>
          </div>
          <span
            className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium"
            style={{ background: status.bg, color: status.fg }}
          >
            {status.label}
          </span>
        </div>

        <div className="mb-2 flex items-baseline justify-between">
          <span className="text-[13px] text-muted">
            {client.total === 0 ? "Nothing added yet" : `${client.approved} of ${client.total} approved`}
          </span>
          <span className="text-[15px] font-medium text-ink">{pct}%</span>
        </div>
        <div className="mb-4 h-[5px] overflow-hidden rounded-full bg-[#EDF4FD]">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 border-t-hairline border-line pt-3.5">
        <span className="min-w-0 truncate text-[12.5px] text-faint">
          {client.lastActivityAt ? `Updated ${relativeTime(client.lastActivityAt)}` : "No posts yet"}
        </span>
        <CompactCopyLink url={buildReviewUrl(client.review_token, appUrl)} />
      </div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="card mx-auto flex max-w-[560px] flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-16">
      <div
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: "rgba(255,90,60,0.12)" }}
      >
        <AddUserIcon />
      </div>
      <h2 className="mb-3 text-[26px] leading-tight sm:text-[28px]">No clients yet</h2>
      <p className="mb-8 max-w-[38ch] text-[14px] leading-relaxed text-muted sm:text-[15px]">
        Create a client workspace, share one review link, and their approvals,
        comments and files start showing up here.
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

export function ClientsIndexPage({
  clients,
  appUrl,
}: {
  clients: ClientSummary[];
  appUrl: string;
}) {
  const [showNewClient, setShowNewClient] = useState(false);

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4 sm:mb-10">
        <h1 className="text-[28px] sm:text-[32px]">Clients</h1>
        <button
          type="button"
          onClick={() => setShowNewClient(true)}
          className="hover-emphasis flex shrink-0 items-center gap-[7px] whitespace-nowrap rounded-[14px] bg-[#0B2340] px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          <PlusIcon /> New client
        </button>
      </div>

      {clients.length === 0 ? (
        <EmptyState onAdd={() => setShowNewClient(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} appUrl={appUrl} />
          ))}
        </div>
      )}

      {showNewClient ? <NewClientModal onClose={() => setShowNewClient(false)} /> : null}
    </>
  );
}
